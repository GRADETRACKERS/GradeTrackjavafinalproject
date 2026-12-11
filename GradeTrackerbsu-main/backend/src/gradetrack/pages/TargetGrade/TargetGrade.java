package gradetrack.pages.TargetGrade;

import gradetrack.logic.GradeScale;
import gradetrack.logic.Validator;
import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.Course;
import gradetrack.model.GradeBook;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.server.PageApi;
import gradetrack.server.RequestBody;
import gradetrack.service.Responder;

import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static gradetrack.service.GradeService.map;

/**
 * Target Grade page (menu 5): ALL the backend code of this page is in this one file.
 *   PUT /api/courses/{id}/target   {target}  (1.00 ... 3.00, blank = no target)
 */
public class TargetGrade implements PageApi {
    private final GradeBook book;
    private final Responder responder;

    public TargetGrade(GradeBook book, Responder responder) { this.book = book; this.responder = responder; }

    /** The grades that can be chosen, each with the final grade (percent) it needs. */
    public static List<Object> choices() {
        List<Object> choices = new ArrayList<>();
        for (double g : GradeScale.targetChoices()) { choices.add(map("gpa", g, "percent", GradeScale.targetPercentForGPA(g))); }
        return choices;
    }

    /** A blank target removes it. */
    public Map<String, Object> setTarget(String courseId, Object target) throws NotFoundException, InvalidInputException, IOException {
        Course c = book.findById(courseId);
        String text = Validator.asText(target);
        if (text.trim().isEmpty()) { c.setTargetGpa(-1); }
        else {
            double gpa = Validator.numberOrNaN(text);
            if (Double.isNaN(gpa)) { throw new InvalidInputException("Choose a target grade."); }
            c.setTargetGpa(gpa);
        }
        return responder.saved(null);
    }

    // ------------------------------------------------------------------ the web address of this page

    @Override
    public Object handle(String method, String[] p, HttpExchange ex) throws NotFoundException, InvalidInputException, IOException {
        if (method.equals("PUT") && p.length == 3 && p[0].equals("courses") && p[2].equals("target")) {
            return setTarget(p[1], RequestBody.read(ex).get("target"));
        }
        return NOT_HANDLED;
    }
}
