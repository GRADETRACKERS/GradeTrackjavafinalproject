package gradetrack.service;

import gradetrack.model.GradeBook;

import java.io.IOException;
import java.util.Map;

/** After a change: save the data, then answer with the updated state (and the id of a new course). Shared by the pages that change data. */
public class Responder {
    /** Gives the whole state the website needs (built by the Overview page). */
    public interface StateSource { Map<String, Object> state(); }

    private final GradeBook book;
    private final StateSource source;

    public Responder(GradeBook book, StateSource source) { this.book = book; this.source = source; }

    public Map<String, Object> saved(String created) throws IOException {
        book.save();
        Map<String, Object> out = source.state();
        if (created != null) { out.put("created", created); }
        return out;
    }
}
