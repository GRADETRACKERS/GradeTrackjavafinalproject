package gradetrack.server;

import gradetrack.logic.Validator.InvalidInputException;

import com.sun.net.httpserver.HttpExchange;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/** Reads the body of a request and turns the JSON text into a Map. Shared by every page's API class. */
public final class RequestBody {
    private RequestBody() { }

    public static Map<String, Object> read(HttpExchange ex) throws IOException, InvalidInputException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        InputStream in = ex.getRequestBody();
        byte[] chunk = new byte[4096];
        int n;
        while ((n = in.read(chunk)) > 0) {
            buffer.write(chunk, 0, n);
            if (buffer.size() > 100000) { throw new InvalidInputException("The request is too large."); }
        }
        return Json.parseObject(buffer.toString("UTF-8"));
    }
}
