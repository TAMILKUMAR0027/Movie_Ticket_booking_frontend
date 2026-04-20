package org.expleo.TicketBookingJavaProject.controller;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;
import java.util.Map;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;

import org.expleo.TicketBookingJavaProject.model.Booking;
import org.expleo.TicketBookingJavaProject.model.Seat;
import org.expleo.TicketBookingJavaProject.model.User;
import org.expleo.TicketBookingJavaProject.repository.impl.BookingRepositoryImpl;
import org.expleo.TicketBookingJavaProject.service.BookingService;
import org.expleo.TicketBookingJavaProject.service.SeatService;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Servlet implementation for Booking and Seat management
 */
@WebServlet("/api/bookings/*")
public class BookingServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private BookingService bookingService = new BookingService();
    private SeatService seatService = new SeatService();
    private BookingRepositoryImpl bookingDAO = new BookingRepositoryImpl();
    private ObjectMapper objectMapper = new ObjectMapper();

    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String pathInfo = request.getPathInfo();
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        if ("/seats".equals(pathInfo)) {
            handleGetSeats(request, response, out);
        } else if ("/my".equals(pathInfo)) {
            handleGetMyBookings(request, response, out);
        } else {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            out.print("{\"message\": \"Endpoint not found\"}");
        }
    }

    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        String pathInfo = request.getPathInfo();
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        if ("/confirm".equals(pathInfo)) {
            handleConfirmBooking(request, response, out);
        } else if ("/cancel".equals(pathInfo)) {
            handleCancelBooking(request, response, out);
        } else {
            response.setStatus(HttpServletResponse.SC_NOT_FOUND);
            out.print("{\"message\": \"Endpoint not found\"}");
        }
    }

    private void handleGetSeats(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        String theatreId = request.getParameter("theatreId");
        String movieId = request.getParameter("movieId");
        String showtime = request.getParameter("showtime");

        if (theatreId != null && movieId != null && showtime != null) {
            String sessionKey = theatreId + "_" + movieId + "_" + showtime.replace(" ", "_").replace(":", "");
            List<Seat> seats = seatService.getSeatLayout(sessionKey);
            out.print(objectMapper.writeValueAsString(seats));
        } else {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.print("{\"message\": \"Missing parameters\"}");
        }
    }

    private void handleConfirmBooking(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            out.print("{\"message\": \"Unauthorized\"}");
            return;
        }

        User user = (User) session.getAttribute("user");
        Booking bookingRequest = objectMapper.readValue(request.getReader(), Booking.class);
        
        // Finalize booking details
        bookingRequest.setBookingId(bookingService.generateBookingId());
        bookingRequest.setUserId(user.getUserId());
        
        // In a real app, we would validate availability and process payment here
        bookingService.confirmBooking(bookingRequest);

        // Update seat status to BOOKED
        String sessionKey = bookingRequest.getTheatreId() + "_" + bookingRequest.getMovieId() + "_" + 
                           bookingRequest.getShowtime().replace(" ", "_").replace(":", "");
        for (String label : bookingRequest.getSeatLabels()) {
            Seat s = seatService.getSeatByLabel(sessionKey, label);
            if (s != null) {
                s.setStatus("BOOKED");
                seatService.updateSeat(s);
            }
        }

        out.print(objectMapper.writeValueAsString(bookingRequest));
    }

    private void handleGetMyBookings(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            out.print("{\"message\": \"Unauthorized\"}");
            return;
        }

        User user = (User) session.getAttribute("user");
        List<Booking> list = bookingDAO.getBookingsByUserId(user.getUserId());
        out.print(objectMapper.writeValueAsString(list));
    }

    private void handleCancelBooking(HttpServletRequest request, HttpServletResponse response, PrintWriter out) throws IOException {
        @SuppressWarnings("unchecked")
        Map<String, String> body = objectMapper.readValue(request.getReader(), Map.class);
        String bookingId = body.get("bookingId");

        try {
            bookingService.cancelBooking(bookingId);
            out.print("{\"message\": \"Booking cancelled successfully\"}");
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }
}
