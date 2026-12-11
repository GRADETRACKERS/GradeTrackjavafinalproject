package gradetrack.service;

import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.GradeBook;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.pages.AddCourse.AddCourse;
import gradetrack.pages.GPA.GPA;
import gradetrack.pages.Overview.Overview;
import gradetrack.pages.TargetGrade.TargetGrade;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * The application layer. The web server only turns HTTP into calls on the page services; every rule
 * lives in the page files (gradetrack/pages/<Page>/<Page>.java) or in the model/logic packages. Every method returns plain Maps
 * and Lists, ready to be written as JSON.
 *
 * This class only wires the four page classes together (one per page of the website) and keeps the original
 * method names, so the self-test and older code still work:
 *   Overview     -> Overview      state()
 *   Add Course   -> AddCourse     addCourse, renameCourse, deleteCourse, addCategory, editCategory, deleteCategory
 *   Target Grade -> TargetGrade   setTarget
 *   GPA          -> GPA           gpa()   (included in state())
 */
public class GradeService {
    private final Overview overview;
    private final AddCourse addCoursePage;
    private final TargetGrade targetGradePage;
    private final GPA gpaPage;

    public GradeService(GradeBook book) {
        this.gpaPage = new GPA(book);
        this.overview = new Overview(book, gpaPage);
        Responder responder = new Responder(book, new Responder.StateSource() {
            @Override public Map<String, Object> state() { return overview.state(); }
        });
        this.addCoursePage = new AddCourse(book, responder);
        this.targetGradePage = new TargetGrade(book, responder);
    }

    /** Builds a Map from key, value, key, value, ... (the order is kept). */
    public static Map<String, Object> map(Object... pairs) {
        Map<String, Object> m = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) { m.put((String) pairs[i], pairs[i + 1]); }
        return m;
    }

    public Overview overviewPage() { return overview; }
    public AddCourse addCoursePage() { return addCoursePage; }
    public TargetGrade targetGradePage() { return targetGradePage; }
    public GPA gpaPage() { return gpaPage; }

    // ---- the original method names, passed on to the page that owns each one

    public Map<String, Object> state() { return overview.state(); }

    public Map<String, Object> addCourse(String name) throws InvalidInputException, IOException { return addCoursePage.addCourse(name); }
    public Map<String, Object> deleteCourse(String courseId) throws NotFoundException, IOException { return addCoursePage.deleteCourse(courseId); }
    public Map<String, Object> renameCourse(String courseId, String newName) throws NotFoundException, InvalidInputException, IOException { return addCoursePage.renameCourse(courseId, newName); }

    public Map<String, Object> addCategory(String courseId, String name, String type, String specification, Object score, Object perfect, Object percent)
            throws NotFoundException, InvalidInputException, IOException {
        return addCoursePage.addCategory(courseId, name, type, specification, score, perfect, percent);
    }

    public Map<String, Object> editCategory(String courseId, String categoryId, String name, String type, String specification, Object score, Object perfect, Object percent)
            throws NotFoundException, InvalidInputException, IOException {
        return addCoursePage.editCategory(courseId, categoryId, name, type, specification, score, perfect, percent);
    }

    public Map<String, Object> deleteCategory(String courseId, String categoryId) throws NotFoundException, IOException { return addCoursePage.deleteCategory(courseId, categoryId); }

    public Map<String, Object> setTarget(String courseId, Object target) throws NotFoundException, InvalidInputException, IOException { return targetGradePage.setTarget(courseId, target); }
}
