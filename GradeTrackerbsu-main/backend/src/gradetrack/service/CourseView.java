package gradetrack.service;

import gradetrack.logic.GradeCalculator;
import gradetrack.logic.GradeScale;
import gradetrack.model.Category;
import gradetrack.model.CategoryGroup;
import gradetrack.model.Course;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Turns one Course into the Map the website receives (entries, category totals, grades and target status).
 * Shared: the Overview, Add Course and Target Grade pages all show courses built here.
 */
public final class CourseView {
    private CourseView() { }

    public static Map<String, Object> courseMap(Course c) {
        List<CategoryGroup> groups = c.getGroups();
        double raw = GradeCalculator.calculateRawTotal(groups);
        double totalPct = GradeCalculator.calculateTotalPercent(groups);
        List<Object> catList = new ArrayList<>();      // every entry; "percent" is the weight of its whole category
        for (Category k : c.getCategories()) {
            Double w = c.getWeight(k.groupKey());
            catList.add(GradeService.map("id", k.getId(), "name", k.getName(), "type", k.getType(), "specification", k.getSpecification(), "typeLabel", k.getTypeLabel(), "group", k.groupKey(),
                    "score", k.getScore(), "perfect", k.getPerfect(), "percent", w == null ? 0 : w, "grade", k.grade()));
        }
        List<Object> groupList = new ArrayList<>();    // the categories: totals first, then the weight
        for (CategoryGroup g : groups) {
            groupList.add(GradeService.map("key", g.getKey(), "label", g.getLabel(), "count", g.getEntries().size(), "score", g.totalScore(), "perfect", g.totalPerfect(),
                    "grade", g.grade(), "percent", g.getWeight(), "contribution", g.contribution()));
        }
        Object target = null;
        if (c.hasTarget()) {
            GradeCalculator.TargetStatus s = GradeCalculator.targetStatus(c);
            boolean done = s.kind == GradeCalculator.Kind.ACHIEVED || s.kind == GradeCalculator.Kind.NOT_REACHED;
            target = GradeService.map("gpa", c.getTargetGpa(), "percent", GradeScale.targetPercentForGPA(c.getTargetGpa()),
                    "kind", s.kind.name(), "needed", done ? null : s.needed,
                    "neededScore", done ? null : s.neededScore, "finalGrade", done ? s.finalGrade : null, "finalGpa", done ? s.finalGpa : null);
        }
        Double initial = GradeCalculator.initialGrade(groups);
        Double fin = initial == null ? null : GradeScale.finalGrade(initial);
        return GradeService.map("id", c.getId(), "name", c.getName(), "categories", catList, "groups", groupList,
                "rawTotal", raw, "totalPercent", totalPct, "remaining", GradeCalculator.remaining(totalPct),
                "initial", initial, "finalGrade", fin,
                "collegeGrade", fin == null ? null : GradeScale.convertToCollegeGrade(fin), "target", target);
    }
}
