package gradetrack.pages.TargetGrade;

import gradetrack.logic.GradeScale;
import gradetrack.logic.Validator;
import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.Course;
import gradetrack.model.GradeBook;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.service.Responder;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static gradetrack.service.GradeService.map;

/** Target Grade page (menu 5): set the college grade wanted for a course. */
public class TargetGradeService {
    private final GradeBook book;
    private final Responder responder;

    public TargetGradeService(GradeBook book, Responder responder) { this.book = book; this.responder = responder; }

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
}
