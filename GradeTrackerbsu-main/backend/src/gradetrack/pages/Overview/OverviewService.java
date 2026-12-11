package gradetrack.pages.Overview;

import gradetrack.model.Course;
import gradetrack.model.GradeBook;
import gradetrack.pages.AddCourse.AddCourseService;
import gradetrack.pages.GPA.GpaService;
import gradetrack.pages.TargetGrade.TargetGradeService;
import gradetrack.service.CourseView;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static gradetrack.service.GradeService.map;

/**
 * Overview page (menu 2: Display Courses). Builds the whole state the website loads: every course with its
 * grades, plus the lists the other pages need (target choices, category types, GPA).
 */
public class OverviewService {
    private final GradeBook book;
    private final GpaService gpa;

    public OverviewService(GradeBook book, GpaService gpa) { this.book = book; this.gpa = gpa; }

    public Map<String, Object> state() {
        List<Object> list = new ArrayList<>();
        for (Course c : book.getCourses()) { list.add(CourseView.courseMap(c)); }
        return map("courses", list, "targetChoices", TargetGradeService.choices(), "categoryTypes", AddCourseService.categoryTypes(), "gpa", gpa.gpa());
    }
}
