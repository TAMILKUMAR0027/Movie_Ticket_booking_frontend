<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CineTicket | Premium Booking</title>
  <link rel="stylesheet" href="style.css">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body>

  <nav id="main-nav">
    <div class="logo" onclick="app.navigate('home')" style="cursor: pointer;">CineTicket</div>
    <div class="search-bar" id="search-container" style="display: none;">
      <input type="text" id="movie-search" oninput="app.searchMovies(this.value)" placeholder="Search for movies, genres, or languages...">
    </div>
    <div class="nav-links" id="nav-actions"></div>
  </nav>

  <main id="app-container">
    
    <!-- ==================== LOGIN VIEW ==================== -->
    <section id="view-login" class="view">
      <div class="auth-container">
        <h2>Welcome Back</h2>
        <p>Sign in to continue</p>
        <form id="login-form" onsubmit="event.preventDefault(); app.login();">
          <div class="input-group">
            <label>Email Address</label>
            <input type="email" id="login-email" required placeholder="user@example.com">
          </div>
          <div class="input-group">
            <label>Password</label>
            <input type="password" id="login-password" required placeholder="••••••••">
          </div>
          <button type="submit" class="btn-primary full-width">Sign In</button>
          <p class="auth-switch">Don't have an account? <span onclick="app.navigate('register')">Sign up</span></p>
          
          <div class="demo-credentials" style="margin-top: 1.5rem; text-align: left; font-size: 0.8rem; color: var(--text-muted);">
            <p><strong>Demo Roles:</strong></p>
            <p onclick="document.getElementById('login-email').value='super@admin.com'; document.getElementById('login-password').value='admin';" style="cursor:pointer; color:var(--accent-cyan)">Super Admin: super@admin.com</p>
            <p onclick="document.getElementById('login-email').value='theatre@admin.com'; document.getElementById('login-password').value='admin';" style="cursor:pointer; color:var(--accent-cyan)">Theatre Admin: theatre@admin.com</p>
            <p onclick="document.getElementById('login-email').value='user@docs.com'; document.getElementById('login-password').value='user';" style="cursor:pointer; color:var(--accent-cyan)">Customer: user@docs.com</p>
          </div>
        </form>
      </div>
    </section>

    <!-- ==================== REGISTER VIEW ==================== -->
    <section id="view-register" class="view hidden">
      <div class="auth-container">
        <button class="btn-back" style="margin-bottom: 2rem; position: absolute; left: 2rem; top: 2rem;" onclick="app.navigate('login')">← Back to Login</button>
        <h2>Create Account</h2>
        <form id="register-form" onsubmit="event.preventDefault(); app.navigate('login');">
          <div class="input-group">
            <label>Full Name</label>
            <input type="text" required placeholder="John Doe">
          </div>
          <div class="input-group">
            <label>Email Address</label>
            <input type="email" required placeholder="john@example.com">
          </div>
          <div class="input-group">
            <label>Password</label>
            <input type="password" required placeholder="••••••••">
          </div>
          <button type="submit" class="btn-primary full-width">Sign Up</button>
          <p class="auth-switch">Already have an account? <span onclick="app.navigate('login')">Sign in</span></p>
        </form>
      </div>
    </section>

    <!-- ==================== PROFILE VIEW ==================== -->
    <section id="view-profile" class="view hidden">
      <div style="padding: 3rem 5%; max-width: 600px; margin: auto;">
        <button class="btn-back" style="margin-bottom: 2rem;" onclick="app.navigate('home')">← Back</button>
        <h2>My Profile</h2>
        <p style="color: var(--text-muted); margin-bottom: 2rem;">Manage your personal information.</p>
        
        <div class="admin-card">
          <form onsubmit="event.preventDefault(); app.updateProfile();">
            <div class="input-group">
              <label>Role</label>
              <input type="text" id="prof-role" class="admin-input" disabled style="background: rgba(255,255,255,0.05); cursor:not-allowed;">
            </div>
            <div class="input-group">
              <label>Email Address</label>
              <input type="email" id="prof-email" class="admin-input" required>
            </div>
            <div class="input-group">
              <label>Name</label>
              <input type="text" id="prof-name" class="admin-input" placeholder="Your Name">
            </div>
            <button class="btn-primary full-width" type="submit">Update Profile</button>
          </form>
        </div>
      </div>
    </section>

    <!-- ==================== HOME / DETAILS / SEATS / CHECKOUT / BOOKINGS views ==================== -->
    <section id="view-home" class="view hidden">
      <div class="hero">
        <h1>Experience Cinema<br>Like Never Before</h1>
        <p>Book tickets for the latest blockbusters in premium theatres with dynamic seat selection.</p>
      </div>
      <h2 class="section-title">Now Showing</h2>
      <div class="movie-grid" id="movie-grid-container"></div>
      <div id="no-search-results" style="display:none; text-align:center; padding: 5rem; color: var(--text-muted); font-size: 1.2rem;">No movies found.</div>
    </section>

    <section id="view-theatres" class="view hidden">
      <div class="page-header" style="padding: 2rem 5%;">
        <button class="btn-back" onclick="app.navigate('home')">← Back</button>
        <h2 id="selected-movie-title" style="margin-top: 1rem; font-size: 2.5rem;">Movie Title</h2>
      </div>
      <div style="padding: 0 5% 5rem;"><div id="theatre-list-container" class="theatre-list"></div></div>
    </section>

    <section id="view-seats" class="view hidden">
      <div class="page-header" style="padding: 2rem 5%; text-align: center;">
        <button class="btn-back" style="position: absolute; left: 5%;" onclick="app.navigate('theatres')">← Back</button>
        <h2 id="seat-theatre-title">Theatre Name</h2>
        <p id="seat-details-subtitle">Movie • Showtime</p>
      </div>
      <div id="ticket-count-prompt" class="modal-inline">
        <h3>How many tickets?</h3>
        <div class="ticket-counter">
          <button onclick="app.updateTicketCount(-1)">-</button><span id="ticket-count-display">2</span><button onclick="app.updateTicketCount(1)">+</button>
        </div>
        <button class="btn-primary" onclick="app.confirmTicketCount()" style="margin-top: 1.5rem;">Select Seats</button>
      </div>
      <div id="seat-layout-container" style="display: none; padding: 0 5% 5rem; max-width: 800px; margin: auto;">
        <div class="screen-indicator">SCREEN</div>
        <div id="seat-grid" class="seat-grid"></div>
        <div style="margin-top: 3rem; display: flex; justify-content: space-between; align-items: center; background: var(--surface-color); padding: 1.5rem; border-radius: 12px;">
          <div><p>Total Amount</p><h2 id="total-amount-display" style="color: var(--accent-cyan);">$0.00</h2></div>
          <button class="btn-primary" id="btn-proceed-checkout" onclick="app.navigate('checkout')" disabled>Proceed to Payment</button>
        </div>
      </div>
    </section>

    <section id="view-checkout" class="view hidden">
      <div style="padding: 2rem 5%; max-width: 600px; margin: auto;">
        <button class="btn-back" style="margin-bottom: 2rem;" onclick="app.navigate('seats')">← Back</button>
        <h2>Checkout securely</h2>
        <div class="admin-card" style="margin-top: 2rem;">
           <div id="booking-summary" style="margin-bottom: 2rem;"></div>
           <form onsubmit="event.preventDefault(); app.processPayment();">
             <button type="submit" class="btn-primary full-width" id="btn-pay">Pay Now</button>
           </form>
        </div>
      </div>
    </section>

    <section id="view-bookings" class="view hidden">
      <div style="padding: 3rem 5%;">
        <button class="btn-back" style="margin-bottom: 2rem;" onclick="app.navigate('home')">← Back</button>
        <h2>My Bookings</h2>
        <div id="my-bookings-list" style="margin-top: 2rem; display: flex; flex-direction: column; gap: 1.5rem;"></div>
      </div>
    </section>

    <!-- ==================== SUPER ADMIN VIEW ==================== -->
    <section id="view-superadmin" class="view hidden">
      <div style="padding: 2rem 5%;">
        <div class="admin-header">
          <h2>Super Admin Portal</h2>
          <button class="btn-primary" onclick="app.logout()">Logout</button>
        </div>
        
        <div class="admin-tabs">
          <button class="tab-btn active" onclick="app.switchTab('super', 'sa-manage')">Manage Theatres</button>
          <button class="tab-btn" onclick="app.switchTab('super', 'sa-create')">Create Theatre</button>
        </div>

        <div id="sa-manage" class="tab-content active admin-card">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1.5rem;">
             <h3>Assignments & Directory</h3>
          </div>
          <div style="overflow-x: auto;">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Theatre Name</th><th>City</th><th>Admin Email</th><th>Actions</th></tr></thead>
              <tbody id="theatre-assignments-tbody"></tbody>
            </table>
          </div>
        </div>

        <div id="sa-create" class="tab-content admin-card">
          <h3>Register New Theatre</h3>
          <form style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 1.5rem;" onsubmit="event.preventDefault(); app.createTheatre();">
             <div class="input-group"><label>Theatre Name</label><input type="text" id="create-t-name" required class="admin-input"></div>
             <div class="input-group"><label>City</label><input type="text" id="create-t-city" required class="admin-input"></div>
             <button class="btn-primary" style="grid-column: span 2;" type="submit">Create Theatre</button>
          </form>
        </div>

        <!-- Inline Assign Modal -->
        <div id="assign-modal" class="modal-overlay">
           <div class="modal-content">
             <h3 style="margin-bottom: 1.5rem;">Assign Admin to <span id="assign-t-name" style="color:var(--accent-cyan)"></span></h3>
             <form id="assign-admin-form" onsubmit="event.preventDefault(); app.assignAdminSubmit();">
                <input type="hidden" id="assign-t-id">
                <div class="input-group"><label>Admin Email</label><input type="email" id="assign-t-email" required class="admin-input"></div>
                <div style="display:flex; justify-content:flex-end; gap: 1rem;">
                   <button type="button" class="btn-back" onclick="document.getElementById('assign-modal').classList.remove('active')">Cancel</button>
                   <button type="submit" class="btn-primary">Save</button>
                </div>
             </form>
           </div>
        </div>
      </div>
    </section>

    <!-- ==================== THEATRE ADMIN VIEW ==================== -->
    <section id="view-theatreadmin" class="view hidden">
      <div style="padding: 2rem 5%;">
        <div class="admin-header">
          <div>
             <h2>Theatre Admin Portal</h2>
             <p style="color: var(--text-muted);" id="theatre-admin-subtitle">Managing: Theatre</p>
          </div>
          <button class="btn-primary" onclick="app.logout()">Logout</button>
        </div>

        <div class="stat-grid" id="ta-stats">
           <div class="stat-card"><h3>0</h3><p>Movies</p></div>
           <div class="stat-card"><h3 style="color: var(--accent-cyan)">$0</h3><p>Revenue generated</p></div>
        </div>

        <div class="admin-tabs">
          <button class="tab-btn active" onclick="app.switchTab('theatre', 'ta-movies')">Manage Movies</button>
          <button class="tab-btn" onclick="app.switchTab('theatre', 'ta-officers')">Theatre Officers</button>
        </div>

        <div id="ta-movies" class="tab-content active admin-card">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1.5rem;">
             <h3>Your Movies Directory</h3>
             <button class="btn-primary" onclick="document.getElementById('add-movie-modal').classList.add('active')">+ Add Movie</button>
          </div>
          <div style="overflow-x: auto;">
             <table class="data-table">
               <thead><tr><th>Title</th><th>Genre</th><th>Language</th><th>Showtimes</th><th>Actions</th></tr></thead>
               <tbody id="ta-movies-tbody"></tbody>
             </table>
          </div>
        </div>

        <div id="ta-officers" class="tab-content admin-card">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1.5rem;">
             <h3>Assigned Officers</h3>
          </div>
          <form style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 2rem; margin-bottom: 2rem;" onsubmit="event.preventDefault(); app.createOfficer();">
             <div class="input-group"><label>Officer Name</label><input type="text" id="off-name" required class="admin-input"></div>
             <div class="input-group"><label>Officer Email</label><input type="email" id="off-email" required class="admin-input"></div>
             <button class="btn-primary" style="grid-column: span 2;" type="submit">Register Officer</button>
          </form>
          <table class="data-table">
             <thead><tr><th>Name</th><th>Email</th><th>Actions</th></tr></thead>
             <tbody id="ta-officers-tbody"></tbody>
          </table>
        </div>

        <!-- Add/Update Movie Modal -->
        <div id="add-movie-modal" class="modal-overlay">
           <div class="modal-content">
             <h3 style="margin-bottom: 1.5rem;" id="am-modal-title">Movie Details</h3>
             <form id="add-movie-form" onsubmit="event.preventDefault(); app.saveMovie();">
               <input type="hidden" id="am-id">
               <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                  <div class="input-group"><label>Title</label><input type="text" id="add-title" required class="admin-input"></div>
                  <div class="input-group"><label>Language</label><input type="text" id="add-lang" required class="admin-input"></div>
                  <div class="input-group"><label>Genre</label><input type="text" id="add-genre" required class="admin-input"></div>
                  <div class="input-group"><label>Showtimes (comma-sep)</label><input type="text" id="add-showtimes" required class="admin-input"></div>
               </div>
               <div style="display:flex; justify-content:flex-end; gap: 1rem; margin-top:1rem;">
                   <button type="button" class="btn-back" onclick="document.getElementById('add-movie-modal').classList.remove('active'); document.getElementById('add-movie-form').reset();">Cancel</button>
                   <button type="submit" class="btn-primary">Save Changes</button>
                </div>
             </form>
           </div>
        </div>

      </div>
    </section>

  </main>

  <script src="app.js"></script>
</body>
</html>
