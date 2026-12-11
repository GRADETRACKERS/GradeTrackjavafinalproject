package gradetrack.server;

import gradetrack.model.GradeBook.DuplicateEntryException;
import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.service.GradeService;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.util.Map;

import static gradetrack.service.GradeService.map;

/**
 * The web server of GradeTrack, built on the JDK's own HTTP server (nothing to download). It
 *   1. serves the website files (index.html, sw.js, manifest, icons/ and the src/ folder with the page code), and
 *   2. answers the JSON calls under /api/ by asking each page's class (gradetrack/pages/<Page>/<Page>.java) in turn.
 *
 * API (every answer is JSON; errors look like {"error": "message"}). Each call belongs to one page of the website:
 *   Overview      GET    /api/health, /api/state               all courses with their grades and target status   (pages/Overview/Overview.java)
 *   Add Course    /api/courses ...                             (pages/AddCourse/AddCourse.java)
 *   Target Grade  PUT /api/courses/{id}/target                 (pages/TargetGrade/TargetGrade.java)
 *   GPA           included in GET /api/state                   (pages/GPA/GPA.java)
 *
 * In full:
 *   POST   /api/courses                                        {name}
 *   PUT    /api/courses/{id}                                   {name}            (edit course name)
 *   DELETE /api/courses/{id}
 *   POST   /api/courses/{id}/categories                        {name, type, specification?, score, perfect, percent}
 *   PUT    /api/courses/{id}/categories/{categoryId}           {name?, type?, specification?, score, perfect, percent}
 *          (type: Quiz, Test, Preliminary Exam, Midterm Exam, Final Exam or Others; Others needs a specification; repeating a listed type there gives 409 Duplicate)
 *   DELETE /api/courses/{id}/categories/{categoryId}
 *   PUT    /api/courses/{id}/target                            {target}  (1.00 ... 3.00, blank = no target)
 */
public class ApiServer implements HttpHandler {
    private HttpServer server;
    private PageApi[] pages;       // one API class per page of the website
    private File webRoot;

    public ApiServer(int port, GradeService service, File webRoot) throws IOException {
        this.pages = new PageApi[] { service.overviewPage(), service.addCoursePage(), service.targetGradePage() };
        this.webRoot = webRoot;
        this.server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/", this);   // every request comes to handle()
    }

    public void start() { server.start(); }
    public void stop() { server.stop(0); }
    public int getPort() { return server.getAddress().getPort(); }

    /** /api/... goes to the API, everything else is a website file. */
    @Override
    public void handle(HttpExchange ex) throws IOException {
        if (ex.getRequestURI().getPath().startsWith("/api/")) { handleApi(ex); } else { handleStatic(ex); }
    }

    // ------------------------------------------------------------------ the API

    private void handleApi(HttpExchange ex) throws IOException {
        int status = ex.getRequestMethod().equals("POST") ? 201 : 200;
        Object body;
        try {
            body = route(ex);
        } catch (NotFoundException e) {
            status = 404;
            body = map("error", e.getMessage());
        } catch (DuplicateEntryException e) {          // must come before InvalidInputException (its parent)
            status = 409;
            body = map("error", e.getMessage(), "existing", e.getExisting());
        } catch (InvalidInputException e) {
            status = 400;
            body = map("error", e.getMessage());
        } catch (IOException e) {
            status = 500;
            body = map("error", "The data could not be saved: " + e.getMessage());
        } catch (RuntimeException e) {
            status = 500;
            body = map("error", "Something went wrong on the server.");
        }
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.getResponseHeaders().set("Cache-Control", "no-store");
        send(ex, status, Json.stringify(body).getBytes("UTF-8"));
    }

    /** Asks each page's API class in turn; the one that recognises the address answers. */
    private Object route(HttpExchange ex) throws NotFoundException, InvalidInputException, IOException {
        String method = ex.getRequestMethod();
        String path = ex.getRequestURI().getPath().substring("/api/".length());
        String[] p = path.split("/");     // /api/courses/c1/categories/k2 -> courses, c1, categories, k2

        for (PageApi page : pages) {
            Object answer = page.handle(method, p, ex);
            if (answer != PageApi.NOT_HANDLED) { return answer; }
        }
        if (p[0].equals("courses")) { throw new NotFoundException("Unknown address or method."); }
        throw new NotFoundException("Unknown address: /api/" + path);
    }

    // ------------------------------------------------------------------ the website files

    private void handleStatic(HttpExchange ex) throws IOException {
        String path = ex.getRequestURI().getPath();
        if (path.equals("/")) { path = "/index.html"; }
        File file = new File(webRoot, path.substring(1));
        if (!isWebsiteFile(path) || !file.isFile() || !ex.getRequestMethod().equals("GET")) {
            ex.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
            send(ex, 404, "Not found".getBytes("UTF-8"));
            return;
        }
        ex.getResponseHeaders().set("Content-Type", contentType(path));
        ex.getResponseHeaders().set("Cache-Control", "no-cache");
        send(ex, 200, Files.readAllBytes(file.toPath()));
    }

    /** Only these files may be downloaded. The Java source code and the data file are never served. */
    private static boolean isWebsiteFile(String path) {
        if (path.equals("/index.html") || path.equals("/sw.js") || path.equals("/manifest.webmanifest")) { return true; }
        if (path.startsWith("/src/")) {        // the page code: src/core, src/styles and src/pages/<Page>/ (only .js and .css)
            return !path.contains("..") && path.matches("/src/[A-Za-z0-9_./-]+\\.(js|css)");
        }
        return path.startsWith("/icons/") && path.substring(7).matches("[A-Za-z0-9_.-]+") && !path.contains("..");
    }

    private static String contentType(String path) {
        if (path.endsWith(".html")) { return "text/html; charset=utf-8"; }
        if (path.endsWith(".js")) { return "text/javascript; charset=utf-8"; }
        if (path.endsWith(".css")) { return "text/css; charset=utf-8"; }
        if (path.endsWith(".webmanifest")) { return "application/manifest+json; charset=utf-8"; }
        if (path.endsWith(".svg")) { return "image/svg+xml"; }
        return "application/octet-stream";
    }

    /** Sends the status code and the bytes, then closes the answer. */
    private static void send(HttpExchange ex, int status, byte[] bytes) throws IOException {
        ex.sendResponseHeaders(status, bytes.length);
        OutputStream out = ex.getResponseBody();
        out.write(bytes);
        out.close();
    }
}
