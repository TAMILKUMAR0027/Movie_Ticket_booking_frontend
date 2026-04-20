/*
 * FILE: TheatreRepositoryImpl.java
 * PURPOSE: Handles all theatre database operations.
 * 
 * OOPS CONCEPTS USED:
 * - Data Access Object (DAO) Pattern
 * - Static methods for easy access
 * 
 * WHAT THIS FILE DOES:
 * - CRUD operations for theatres
 * - Filter theatres by city
 * - Get all cities
 * - Assign admins to theatres
 * 
 * DATABASE TABLE: theatres
 */


//------------Author Name: Krishna Prasath---------------



package org.expleo.TicketBookingJavaProject.repository.impl;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

import org.expleo.TicketBookingJavaProject.config.DBConnection;
import org.expleo.TicketBookingJavaProject.dao.TheatreDAO;
import org.expleo.TicketBookingJavaProject.model.Theatre;

/*
 * Repository implementation for Theatre database operations.
 * Implements TheatreDAO interface for proper DAO pattern.
 */
public class TheatreRepositoryImpl implements TheatreDAO {

    /*
     * getAllTheatres - Gets all theatres (DAO implementation)
     */
    @Override
    public List<Theatre> getAllTheatres() {
        List<Theatre> theatres = new ArrayList<>();
        String query = "SELECT * FROM theatres";
        
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(query)) {
            
            while (rs.next()) {
                Theatre theatre = new Theatre(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("city")
                );
                theatre.setAdminId(rs.getInt("adminId"));
                theatres.add(theatre);
            }
        } catch (SQLException e) {
            System.out.println("Error fetching theatres: " + e.getMessage());
            e.printStackTrace();
        }
        return theatres;
    }

    /*
     * getTheatreById - Gets theatre by ID
     */
    @Override
    public Theatre getTheatreById(int id) {
        String query = "SELECT * FROM theatres WHERE id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            stmt.setInt(1, id);
            ResultSet rs = stmt.executeQuery();
            
            if (rs.next()) {
                Theatre theatre = new Theatre(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("city")
                );
                theatre.setAdminId(rs.getInt("adminId"));
                return theatre;
            }
        } catch (SQLException e) {
            System.out.println("Error fetching theatre: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }

    /*
     * addTheatre - Adds new theatre
     */
    @Override
    public void addTheatre(Theatre theatre) {
        String query = "INSERT INTO theatres (name, city, adminId) VALUES (?, ?, ?)";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setString(1, theatre.getName());
            stmt.setString(2, theatre.getCity());
            stmt.setInt(3, theatre.getAdminId());
            
            stmt.executeUpdate();
            
            // Get generated ID
            try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                if (generatedKeys.next()) {
                    theatre.setId(generatedKeys.getInt(1));
                }
            }
            System.out.println("Theatre added successfully!");
        } catch (SQLException e) {
            System.out.println("Error adding theatre: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /*
     * updateTheatre - Updates theatre information
     */
    @Override
    public void updateTheatre(int theatreId, Theatre theatre) {
        String query = "UPDATE theatres SET name = ?, city = ? WHERE id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            stmt.setString(1, theatre.getName());
            stmt.setString(2, theatre.getCity());
            stmt.setInt(3, theatreId);
            
            int rowsAffected = stmt.executeUpdate();
            if (rowsAffected > 0) {
                System.out.println("Theatre updated successfully!");
            } else {
                System.out.println("Theatre not found!");
            }
        } catch (SQLException e) {
            System.out.println("Error updating theatre: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /*
     * deleteTheatre - Deletes theatre (DAO implementation)
     */
    @Override
    public void deleteTheatre(int id) {
        String query = "DELETE FROM theatres WHERE id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            stmt.setInt(1, id);
            int rowsAffected = stmt.executeUpdate();
            
            if (rowsAffected > 0) {
                System.out.println("Theatre removed successfully!");
            } else {
                System.out.println("Theatre not found!");
            }
        } catch (SQLException e) {
            System.out.println("Error removing theatre: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /*
     * updateTheatreAdmin - Assigns admin to theatre
     */
    @Override
    public void updateTheatreAdmin(int theatreId, int adminId) {
        String query = "UPDATE theatres SET adminId = ? WHERE id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            stmt.setInt(1, adminId);
            stmt.setInt(2, theatreId);
            
            stmt.executeUpdate();
        } catch (SQLException e) {
            System.out.println("Error updating theatre admin: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    /*
     * getTheatresByCity - Gets theatres in a city
     */
    @Override
    public List<Theatre> getTheatresByCity(String city) {
        List<Theatre> theatres = new ArrayList<>();
        String query = "SELECT * FROM theatres WHERE city = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            stmt.setString(1, city);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Theatre theatre = new Theatre(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("city")
                );
                theatre.setAdminId(rs.getInt("adminId"));
                theatres.add(theatre);
            }
        } catch (SQLException e) {
            System.out.println("Error fetching theatres by city: " + e.getMessage());
            e.printStackTrace();
        }
        return theatres;
    }
    
    /*
     * getAllCities - Gets all unique cities
     */
    @Override
    public List<String> getAllCities() {
        List<String> cities = new ArrayList<>();
        String query = "SELECT DISTINCT city FROM theatres ORDER BY city";
        
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(query)) {
            
            while (rs.next()) {
                cities.add(rs.getString("city"));
            }
        } catch (SQLException e) {
            System.out.println("Error fetching cities: " + e.getMessage());
            e.printStackTrace();
        }
        return cities;
    }

    /*
     * getTheatresByMovieId - Gets theatres playing a specific movie
     */
    @Override
    public List<Theatre> getTheatresByMovieId(String movieId) {
        List<Theatre> theatres = new ArrayList<>();
        String query = "SELECT t.* FROM theatres t JOIN movies m ON t.id = m.theatre_id WHERE m.id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(query)) {
            
            stmt.setString(1, movieId);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Theatre theatre = new Theatre(
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("city")
                );
                theatre.setAdminId(rs.getInt("adminId"));
                theatres.add(theatre);
            }
        } catch (SQLException e) {
            System.out.println("Error fetching theatres by movie: " + e.getMessage());
            e.printStackTrace();
        }
        return theatres;
    }
}
