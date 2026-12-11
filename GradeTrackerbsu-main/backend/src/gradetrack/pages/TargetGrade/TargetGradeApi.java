package gradetrack.pages.TargetGrade;

import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.server.PageApi;
import gradetrack.server.RequestBody;

import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;

/** Target Grade page API:  PUT /api/courses/{id}/target   {target}  (1.00 ... 3.00, blank = no target) */
public class TargetGradeApi implements PageApi {
    private final TargetGradeService service;

    public TargetGradeApi(TargetGradeService service) { this.service = service; }

    @Override
    public Object handle(String method, String[] p, HttpExchange ex) throws NotFoundException, InvalidInputException, IOException {
        if (method.equals("PUT") && p.length == 3 && p[0].equals("courses") && p[2].equals("target")) {
            return service.setTarget(p[1], RequestBody.read(ex).get("target"));
        }
        return NOT_HANDLED;
    }
}
