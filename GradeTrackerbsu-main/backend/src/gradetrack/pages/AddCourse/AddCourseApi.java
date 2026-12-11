package gradetrack.pages.AddCourse;

import gradetrack.logic.Validator;
import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.server.PageApi;
import gradetrack.server.RequestBody;

import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.Map;

/**
 * Add Course page API:
 *   POST   /api/courses                                        {name}
 *   PUT    /api/courses/{id}                                   {name}            (edit course name)
 *   DELETE /api/courses/{id}
 *   POST   /api/courses/{id}/categories                        {name, type, specification?, score, perfect, percent}
 *   PUT    /api/courses/{id}/categories/{categoryId}           {name?, type?, specification?, score, perfect, percent}
 *          (type: Quiz, Test, Preliminary Exam, Midterm Exam, Final Exam or Others; Others needs a specification; repeating a listed type there gives 409 Duplicate)
 *   DELETE /api/courses/{id}/categories/{categoryId}
 */
public class AddCourseApi implements PageApi {
    private final AddCourseService service;

    public AddCourseApi(AddCourseService service) { this.service = service; }

    @Override
    public Object handle(String method, String[] p, HttpExchange ex) throws NotFoundException, InvalidInputException, IOException {
        if (!p[0].equals("courses")) { return NOT_HANDLED; }
        boolean post = method.equals("POST"), put = method.equals("PUT"), del = method.equals("DELETE");
        String sub = p.length >= 3 ? p[2] : "";

        if (p.length == 1 && post) { return service.addCourse(Validator.asText(RequestBody.read(ex).get("name"))); }
        if (p.length == 2 && put) { return service.renameCourse(p[1], Validator.asText(RequestBody.read(ex).get("name"))); }
        if (p.length == 2 && del) { return service.deleteCourse(p[1]); }
        if (p.length == 3 && sub.equals("categories") && post) {
            Map<String, Object> b = RequestBody.read(ex);
            return service.addCategory(p[1], Validator.asText(b.get("name")), Validator.asText(b.get("type")), Validator.asText(b.get("specification")), b.get("score"), b.get("perfect"), b.get("percent"));
        }
        if (p.length == 4 && sub.equals("categories") && put) {
            Map<String, Object> b = RequestBody.read(ex);
            return service.editCategory(p[1], p[3], Validator.asText(b.get("name")), Validator.asText(b.get("type")), Validator.asText(b.get("specification")), b.get("score"), b.get("perfect"), b.get("percent"));
        }
        if (p.length == 4 && sub.equals("categories") && del) { return service.deleteCategory(p[1], p[3]); }
        return NOT_HANDLED;
    }
}
