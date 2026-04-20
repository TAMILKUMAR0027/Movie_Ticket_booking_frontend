package org.expleo.TicketBookingJavaProject.controller;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.expleo.TicketBookingJavaProject.model.Movie;
import org.expleo.TicketBookingJavaProject.model.Theatre;
import org.expleo.TicketBookingJavaProject.repository.impl.MovieRepositoryImpl;
import org.expleo.TicketBookingJavaProject.repository.impl.TheatreRepositoryImpl;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Servlet implementation for Movie and Theatre data
 */
@WebServlet("/api/movies/*")
public class MovieServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private MovieRepositoryImpl movieDAO = new MovieRepositoryImpl();
    private TheatreRepositoryImpl theatreDAO = new TheatreRepositoryImpl();
    private ObjectMapper objectMapper = new ObjectMapper();

    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String pathInfo = request.getPathInfo();
        System.out.println("Processing Movie request: " + pathInfo);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        if (pathInfo == null || "/".equals(pathInfo)) {
            // List all movies
            List<Movie> movies = movieDAO.getAllMovies();
            out.print(objectMapper.writeValueAsString(movies));
        } else if ("/playing".equals(pathInfo)) {
            // Get theatres playing a specific movie
            String movieId = request.getParameter("movieId");
            if (movieId != null) {
                List<Theatre> theatres = theatreDAO.getTheatresByMovieId(movieId);
                out.print(objectMapper.writeValueAsString(theatres));
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"message\": \"Missing movieId parameter\"}");
            }
        } else if (pathInfo.startsWith("/search")) {
            String query = request.getParameter("query");
            if (query != null) {
                List<Movie> results = movieDAO.searchByTitle(query);
                out.print(objectMapper.writeValueAsString(results));
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"message\": \"Missing query parameter\"}");
            }
        } else {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            out.print("{\"message\": \"Endpoint not found\"}");
        }
    }
}
