package gradetrack.server;

import gradetrack.logic.Validator.InvalidInputException;
import gradetrack.model.GradeBook.NotFoundException;

import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;

/**
 * One page of the website has one PageApi (in its own folder under pages/). ApiServer asks each page in turn
 * whether the address is its own; the page that recognises it answers, the others return NOT_HANDLED.
 */
public interface PageApi {
    /** Returned when the address does not belong to this page. */
    Object NOT_HANDLED = new Object();

    /**
     * @param method GET, POST, PUT or DELETE
     * @param path   the address after /api/, split on "/"   (/api/courses/c1/categories -> courses, c1, categories)
     */
    Object handle(String method, String[] path, HttpExchange ex) throws NotFoundException, InvalidInputException, IOException;
}
