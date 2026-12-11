package gradetrack.pages.Overview;

import gradetrack.logic.GradeCalculator;
import gradetrack.logic.GradeScale;
import gradetrack.model.Category;
import gradetrack.model.CategoryGroup;
import gradetrack.model.Course;
import gradetrack.model.GradeBook;
import gradetrack.pages.AddCourse.AddCourse;
import gradetrack.pages.GPA.GPA;
import gradetrack.pages.TargetGrade.TargetGrade;
import gradetrack.server.PageApi;

import com.sun.net.httpserver.HttpExchange;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static gradetrack.service.GradeService.map;

/**
 * Overview page (menu 2: Display Courses): ALL the backend code of this page is in this one file.
 *   GET /api/health
 *   GET /api/state     all courses with their grades and target status, plus the lists the other pages need
 *
 * It also holds the computation that turns a Course into what the website shows
 * (category totals, initial grade, final grade, college grade, target status).
 */
public class Overview implements PageApi {
    private final GradeBook book;
    private final GPA gpa;

    public Overview(GradeBook book, GPA gpa) { this.book = book; this.gpa = gpa; }

    /** The whole state the website loads: every course, the target choices, the category types and the GPA. */
    public Map<String, Object> state() {
        List<Object> list = new ArrayList<>();
        for (Course c : book.getCourses()) { list.add(courseMap(c)); }
        return map("courses", list, "targetChoices", TargetGrade.choices(), "categoryTypes", AddCourse.categoryTypes(), "gpa", gpa.gpa());
    }

    // ------------------------------------------------------------------ the web addresses of this page

    @Override
    public Object handle(String method, String[] p, HttpExchange ex) {
        boolean get = method.equals("GET");
        if (get && p.length == 1 && p[0].equals("health")) { return map("ok", true, "app", "GradeTrack", "backend", "Java " + System.getProperty("java.version")); }
        if (get && p.length == 1 && p[0].equals("state")) { return state(); }
        return NOT_HANDLED;
    }

    // ------------------------------------------------------------------ the computation

    private static Map<String, Object> courseMap(Course c) {
        List<CategoryGroup> groups = c.getGroups();
        double raw = GradeCalculator.calculateRawTotal(groups);
        double totalPct = GradeCalculator.calculateTotalPercent(groups);
        List<Object> catList = new ArrayList<>();      // every entry; "percent" is the weight of its whole category
        for (Category k : c.getCategories()) {
            Double w = c.getWeight(k.groupKey());
            catList.add(map("id", k.getId(), "name", k.getName(), "type", k.getType(), "specification", k.getSpecification(), "typeLabel", k.getTypeLabel(), "group", k.groupKey(),
                    "score", k.getScore(), "perfect", k.getPerfect(), "percent", w == null ? 0 : w, "grade", k.grade()));
        }
        List<Object> groupList = new ArrayList<>();    // the categories: totals first, then the weight
        for (CategoryGroup g : groups) {
            groupList.add(map("key", g.getKey(), "label", g.getLabel(), "count", g.getEntries().size(), "score", g.totalScore(), "perfect", g.totalPerfect(),
                    "grade", g.grade(), "percent", g.getWeight(), "contribution", g.contribution()));
        }
        Object target = null;
        if (c.hasTarget()) {
            GradeCalculator.TargetStatus s = GradeCalculator.targetStatus(c);
            boolean done = s.kind == GradeCalculator.Kind.ACHIEVED || s.kind == GradeCalculator.Kind.NOT_REACHED;
            target = map("gpa", c.getTargetGpa(), "percent", GradeScale.targetPercentForGPA(c.getTargetGpa()),
                    "kind", s.kind.name(), "needed", done ? null : s.needed,
                    "neededScore", done ? null : s.neededScore, "finalGrade", done ? s.finalGrade : null, "finalGpa", done ? s.finalGpa : null);
        }
        Double initial = GradeCalculator.initialGrade(groups);
        Double fin = initial == null ? null : GradeScale.finalGrade(initial);
        return map("id", c.getId(), "name", c.getName(), "categories", catList, "groups", groupList,
                "rawTotal", raw, "totalPercent", totalPct, "remaining", GradeCalculator.remaining(totalPct),
                "initial", initial, "finalGrade", fin,
                "collegeGrade", fin == null ? null : GradeScale.convertToCollegeGrade(fin), "target", target);
    }
}
