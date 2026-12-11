package gradetrack.pages.Overview;

import gradetrack.server.PageApi;

import com.sun.net.httpserver.HttpExchange;

import static gradetrack.service.GradeService.map;

/** Overview page API:  GET /api/health  and  GET /api/state  (all courses with their grades and target status). */
public class OverviewApi implements PageApi {
    private final OverviewService service;

    public OverviewApi(OverviewService service) { this.service = service; }

    @Override
    public Object handle(String method, String[] p, HttpExchange ex) {
        boolean get = method.equals("GET");
        if (get && p.length == 1 && p[0].equals("health")) { return map("ok", true, "app", "GradeTrack", "backend", "Java " + System.getProperty("java.version")); }
        if (get && p.length == 1 && p[0].equals("state")) { return service.state(); }
        return NOT_HANDLED;
    }
}
