package gradetrack.pages.GPA;

import gradetrack.logic.GradeCalculator;
import gradetrack.logic.GradeScale;
import gradetrack.model.CategoryGroup;
import gradetrack.model.Course;
import gradetrack.model.GradeBook;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static gradetrack.service.GradeService.map;

/**
 * GPA page: ALL the backend code of this page is in this one file. A course counts once 100% of it is entered (nothing is left to earn); the GPA is the
 * average of those courses' college grades. Courses still in progress are listed but not counted.
 */
public class GPA {
    private final GradeBook book;

    public GPA(GradeBook book) { this.book = book; }

    public Map<String, Object> gpa() {
        List<Object> rows = new ArrayList<>();
        double sum = 0;
        int counted = 0;
        for (Course c : book.getCourses()) {
            List<CategoryGroup> cats = c.getGroups();
            double totalPct = GradeCalculator.calculateTotalPercent(cats);
            boolean done = !cats.isEmpty() && GradeCalculator.remaining(totalPct) <= 0;
            Double initial = GradeCalculator.initialGrade(cats);
            Double fin = initial == null ? null : GradeScale.finalGrade(initial);
            double grade = fin == null ? 5.00 : GradeScale.convertToCollegeGrade(fin);
            if (done) { sum += grade; counted++; }
            rows.add(map("id", c.getId(), "name", c.getName(), "initial", initial, "finalGrade", fin, "totalPercent", totalPct,
                    "collegeGrade", done ? grade : null, "complete", done));
        }
        return map("average", counted == 0 ? null : sum / counted, "counted", counted, "rows", rows);
    }
}
