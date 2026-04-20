package org.expleo.TicketBookingJavaProject.controller;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.Map;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

import org.expleo.TicketBookingJavaProject.model.User;
import org.expleo.TicketBookingJavaProject.repository.impl.UserRepositoryImpl;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Servlet implementation for Authentication (Login/Register/Logout)
 */
@WebServlet("/api/auth/*")
public class AuthServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private UserRepositoryImpl userDAO = UserRepositoryImpl.getInstance();
    private ObjectMapper objectMapper = new ObjectMapper();

    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String pathInfo = request.getPathInfo();
        System.out.println("Processing Auth request: " + pathInfo);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        if ("/login".equals(pathInfo)) {
            handleLogin(request, response, out);
        } else if ("/register".equals(pathInfo)) {
            handleRegister(request, response, out);
        } else if ("/logout".equals(pathInfo)) {
            handleLogout(request, response, out);
        } else {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            out.print("{\"message\": \"Endpoint not found\"}");
        }
    }

    private void handleLogin(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        @SuppressWarnings("unchecked")
        Map<String, String> credentials = objectMapper.readValue(request.getReader(), Map.class);
        String email = credentials.get("email");
        String password = credentials.get("password");

        User user = userDAO.authenticate(email, password);

        if (user != null) {
            HttpSession session = request.getSession();
            session.setAttribute("user", user);
            out.print(objectMapper.writeValueAsString(user));
        } else {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            out.print("{\"message\": \"Invalid email or password\"}");
        }
    }

    private void handleRegister(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        User newUser = objectMapper.readValue(request.getReader(), User.class);
        
        if (userDAO.getUserByEmail(newUser.getEmail()) != null) {
            response.setStatus(HttpServletResponse.SC_CONFLICT);
            out.print("{\"message\": \"Email already registered\"}");
            return;
        }

        newUser.setRole("Customer"); // Default role
        userDAO.addUser(newUser);
        out.print(objectMapper.writeValueAsString(newUser));
    }

    private void handleLogout(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        out.print("{\"message\": \"Logged out successfully\"}");
    }

    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        System.out.println("Processing Me request");
        String pathInfo = request.getPathInfo();
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();

        if ("/me".equals(pathInfo)) {
            HttpSession session = request.getSession(false);
            if (session != null && session.getAttribute("user") != null) {
                out.print(objectMapper.writeValueAsString(session.getAttribute("user")));
            } else {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.print("{\"message\": \"Not logged in\"}");
            }
        }
    }
}
