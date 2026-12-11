package gradetrack.pages.AddCourse;

import gradetrack.logic.Validator;
import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.Category;
import gradetrack.model.Course;
import gradetrack.model.GradeBook;
import gradetrack.model.GradeBook.NotFoundException;
import gradetrack.service.Responder;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Add Course page (menus 1, 3 and 4): add, rename and delete courses, and add, edit and delete their categories. */
public class AddCourseService {
    private final GradeBook book;
    private final Responder responder;

    public AddCourseService(GradeBook book, Responder responder) { this.book = book; this.responder = responder; }

    /** The category types for the drop-down: Quiz, Test, Preliminary Exam, Midterm Exam, Final Exam, Others. */
    public static List<Object> categoryTypes() { return new ArrayList<Object>(Category.TYPES); }

    /** Menu 1: Add Course. */
    public Map<String, Object> addCourse(String name) throws InvalidInputException, IOException {
        Course c = new Course(name);
        book.addCourse(c);                       // throws DuplicateEntryException
        return responder.saved(c.getId());
    }

    /** Menu 3: Delete Course. */
    public Map<String, Object> deleteCourse(String courseId) throws NotFoundException, IOException {
        book.removeCourse(book.findById(courseId));
        return responder.saved(null);
    }

    /** Menu 4 - Edit Course Name. */
    public Map<String, Object> renameCourse(String courseId, String newName) throws NotFoundException, InvalidInputException, IOException {
        book.renameCourse(book.findById(courseId), newName);
        return responder.saved(null);
    }

    /**
     * Menu 4 - Add a New Category (an entry such as Quiz 1). The percent is the weight of the WHOLE category the entry
     * belongs to (all the Quizzes); leave it blank to keep the weight the category already has.
     */
    public Map<String, Object> addCategory(String courseId, String name, String type, String specification, Object score, Object perfect, Object percent)
            throws NotFoundException, InvalidInputException, IOException {
        Course c = book.findById(courseId);
        c.addCategory(new Category(name, type, specification, num(score), num(perfect)), weight(percent));
        return responder.saved(null);
    }

    /** Menu 4 - Edit a Category (score and perfect score; the name and type too when given; the percent is the weight of its whole category). */
    public Map<String, Object> editCategory(String courseId, String categoryId, String name, String type, String specification, Object score, Object perfect, Object percent)
            throws NotFoundException, InvalidInputException, IOException {
        Course c = book.findById(courseId);
        c.updateCategory(c.findCategory(categoryId), name, type, specification, num(score), num(perfect), weight(percent));
        return responder.saved(null);
    }

    /** Menu 4 - Delete a Category. */
    public Map<String, Object> deleteCategory(String courseId, String categoryId) throws NotFoundException, IOException {
        Course c = book.findById(courseId);
        c.removeCategory(c.findCategory(categoryId));
        return responder.saved(null);
    }

    private static double num(Object value) { return Validator.numberOrNaN(Validator.asText(value)); }

    /** A weight from the website: blank gives NaN (keep the weight the category has); text that is not a number gives -1 (rejected by Course). */
    private static double weight(Object value) {
        String text = Validator.asText(value).trim();
        if (text.isEmpty()) { return Double.NaN; }
        double v = Validator.numberOrNaN(text);
        return Double.isNaN(v) ? -1 : v;
    }
}
