// State
const state = {
  currentUser: null,
  currentView: 'home',
  bookingDetails: { movie: null, theatre: null, showtime: null, ticketCount: 2, selectedSeats: [], amount: 0 }
};

const app = {
  navigate(viewId) {
    if (viewId === 'home' && state.currentUser) {
      if (state.currentUser.role === 'Super Admin') viewId = 'superadmin';
      else if (state.currentUser.role === 'Theatre Admin') viewId = 'theatreadmin';
    }

    document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
    
    const target = document.getElementById(`view-${viewId}`);
    if(target) target.classList.remove('hidden');
    
    state.currentView = viewId;
    this.updateNav();

    if (viewId === 'home') this.fetchMovies();
    if (viewId === 'checkout') this.renderCheckout();
    if (viewId === 'bookings') this.fetchMyBookings();
    if (viewId === 'profile') this.renderProfile();
    // Admin views would also need fetch implementations...
  },

  updateNav() {
    const actions = document.getElementById('nav-actions');
    const search = document.getElementById('search-container');
    
    search.style.display = (state.currentView === 'home') ? 'block' : 'none';

    if (state.currentUser) {
      const isUser = state.currentUser.role === 'Customer';
      actions.innerHTML = `
        ${isUser ? '<button onclick="app.navigate(\'bookings\')" style="margin-right: 1rem; color: var(--accent-cyan)">My Bookings</button>' : ''}
        <button onclick="app.navigate('profile')" style="margin-right: 1rem;">Profile</button>
        <button class="btn-primary" onclick="app.logout()">Logout</button>
      `;
    } else {
      actions.innerHTML = `<button onclick="app.navigate('login')">Sign In</button><button class="btn-primary" onclick="app.navigate('register')">Sign Up</button>`;
    }
  },

  // Auth & Profile
  async login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const response = await fetch('api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        state.currentUser = await response.json();
        this.navigate('home');
      } else {
        const err = await response.json();
        alert(err.message || 'Login failed');
      }
    } catch (e) {
      console.error(e);
      alert('Error connecting to server');
    }
  },

  async logout() {
    await fetch('api/auth/logout', { method: 'POST' });
    state.currentUser = null;
    this.navigate('login');
  },

  renderProfile() {
    document.getElementById('prof-email').value = state.currentUser.email;
    document.getElementById('prof-name').value = state.currentUser.name || '';
    document.getElementById('prof-role').value = state.currentUser.role;
  },

  // Movie Browsing
  async fetchMovies() {
    console.log("Fetching movies...");
    try {
      const response = await fetch('api/movies');
      if (!response.ok) throw new Error("HTTP error " + response.status);
      const movies = await response.json();
      console.log("Movies received:", movies);
      this.renderMovies(movies);
    } catch (e) {
      console.error("Fetch movies failed:", e);
      document.getElementById('movie-grid-container').innerHTML = `<p style="color:red; text-align:center; padding:2rem;">Failed to load movies. Is the server running?</p>`;
    }
  },

  renderMovies(moviesList) {
    const container = document.getElementById('movie-grid-container');
    const noneFound = document.getElementById('no-search-results');
    
    if(!moviesList || moviesList.length === 0) { 
      container.style.display = 'none'; 
      noneFound.style.display = 'block'; 
      return; 
    }
    container.style.display = 'grid'; 
    noneFound.style.display = 'none';

    container.innerHTML = moviesList.map(m => `
      <div class="movie-card"><div class="movie-poster"><img src="${m.poster || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&q=80'}"></div>
      <div class="movie-info"><h3>${m.title}</h3>
      <div class="tags"><span class="tag">${m.genre}</span><span class="tag">${m.language}</span></div>
      <button class="book-btn" onclick="app.selectMovie('${m.id}')">Book Tickets</button></div></div>
    `).join('');
  },

  async selectMovie(movieId) {
    if(!state.currentUser) return alert("Please login to book tickets") || this.navigate('login');
    
    // Fetch movie details
    console.log("Selecting movie:", movieId);
    const moviesResp = await fetch('api/movies');
    const movies = await moviesResp.json();
    const movie = movies.find(m => m.id === movieId);
    state.bookingDetails.movie = movie;
    document.getElementById('selected-movie-title').innerText = movie.title;
    
    // Fetch theatres playing this movie
    const response = await fetch(`api/movies/playing?movieId=${movieId}`);
    const theatres = await response.json();
    
    const container = document.getElementById('theatre-list-container');
    
    if(theatres.length === 0) container.innerHTML = `<p>No theatres currently playing this movie.</p>`;
    else {
      // For this prototype, we'll use standard showtimes as per the backend BookingController
      const standardTimes = ['10:00 AM', '01:30 PM', '06:00 PM', '10:00 PM'];
      container.innerHTML = theatres.map(t => `
        <div class="theatre-card"><h3 style="font-size: 1.2rem;">${t.name} <span style="color:var(--text-muted); font-size:0.9rem;">${t.city}</span></h3>
              <div class="showtimes">${standardTimes.map(time => `<button class="showtime-btn" onclick="app.selectShowtime(${t.id}, '${time}')">${time}</button>`).join('')}</div></div>
      `).join('');
    }
    this.navigate('theatres');
  },

  selectShowtime(tId, time) {
    // We'll need theatre name too, could fetch or find in previous list
    state.bookingDetails.theatre = { id: tId, name: document.querySelector('.theatre-card h3').innerText.split(' Salem')[0] }; // Simple hack for now
    state.bookingDetails.showtime = time;
    document.getElementById('seat-theatre-title').innerText = "Seat Selection";
    document.getElementById('seat-details-subtitle').innerText = `${state.bookingDetails.movie.title} • ${time}`;
    state.bookingDetails.selectedSeats = [];
    document.getElementById('ticket-count-prompt').style.display = 'block';
    document.getElementById('seat-layout-container').style.display = 'none';
    this.navigate('seats');
  },

  updateTicketCount(change) {
    state.bookingDetails.ticketCount = Math.max(1, Math.min(10, state.bookingDetails.ticketCount + change));
    document.getElementById('ticket-count-display').innerText = state.bookingDetails.ticketCount;
  },

  confirmTicketCount() {
    document.getElementById('ticket-count-prompt').style.display = 'none';
    document.getElementById('seat-layout-container').style.display = 'block';
    this.fetchSeats(); 
  },

  async fetchSeats() {
    const { theatre, movie, showtime } = state.bookingDetails;
    const response = await fetch(`api/bookings/seats?theatreId=${theatre.id}&movieId=${movie.id}&showtime=${encodeURIComponent(showtime)}`);
    const seats = await response.json();
    this.renderSeats(seats);
    this.updateTotal();
  },

  renderSeats(seats) {
    const grid = document.getElementById('seat-grid');
    let html = '';
    
    // Group seats by row
    const rows = {};
    seats.forEach(s => {
      if (!rows[s.row]) rows[s.row] = [];
      rows[s.row].push(s);
    });

    Object.keys(rows).sort().forEach(r => {
      html += `<div class="seat-row"><div class="seat-row-label">${r}</div>`;
      rows[r].forEach(s => {
        const isSelected = state.bookingDetails.selectedSeats.includes(s.seatLabel);
        const statusClass = s.status.toLowerCase();
        html += `<div class="seat ${statusClass} ${isSelected ? 'selected' : ''}" id="seat-${s.seatLabel}" onclick="app.toggleSeat('${s.seatLabel}', '${s.status}')">${s.seatNumber}</div>`;
      });
      html += `</div>`;
    });
    grid.innerHTML = html;
  },

  toggleSeat(label, status) {
    if(status && status.toLowerCase() === 'booked') return;
    const el = document.getElementById(`seat-${label}`);
    if(el.classList.contains('booked')) return;
    
    if(el.classList.contains('selected')) {
      el.classList.remove('selected');
      state.bookingDetails.selectedSeats = state.bookingDetails.selectedSeats.filter(s => s !== label);
    } else {
      if(state.bookingDetails.selectedSeats.length >= state.bookingDetails.ticketCount) return alert(`You can only select ${state.bookingDetails.ticketCount} seats.`);
      el.classList.add('selected');
      state.bookingDetails.selectedSeats.push(label);
    }
    this.updateTotal();
  },

  updateTotal() {
    let total = 0; 
    state.bookingDetails.selectedSeats.forEach(s => { 
      const row = s[0];
      if (['A','B','C'].includes(row)) total += 190;
      else if (['D','E','F','G'].includes(row)) total += 160;
      else total += 60;
    });
    state.bookingDetails.amount = total;
    document.getElementById('total-amount-display').innerText = `₹${total}`;
    document.getElementById('btn-proceed-checkout').disabled = (state.bookingDetails.selectedSeats.length !== state.bookingDetails.ticketCount);
  },

  renderCheckout() {
    document.getElementById('booking-summary').innerHTML = `
      <h3 style="margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">Booking Summary</h3>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;"><span style="color: var(--text-muted)">Movie</span><span><strong>${state.bookingDetails.movie.title}</strong></span></div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;"><span style="color: var(--text-muted)">Theatre</span><span>${state.bookingDetails.theatre.name} - ${state.bookingDetails.showtime}</span></div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;"><span style="color: var(--text-muted)">Seats</span><span>${state.bookingDetails.selectedSeats.join(', ')}</span></div>
      <div style="display: flex; justify-content: space-between; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);"><span style="color: var(--text-muted)">Total Payable</span><span style="color: var(--accent-cyan); font-weight: bold; font-size: 1.2rem;">₹${state.bookingDetails.amount}</span></div>
    `;
  },

  async processPayment() {
    const btn = document.getElementById('btn-pay');
    btn.innerHTML = 'Processing...'; btn.disabled = true;
    
    const bookingData = {
      movieId: state.bookingDetails.movie.id,
      theatreId: state.bookingDetails.theatre.id,
      showtime: state.bookingDetails.showtime,
      seatLabels: state.bookingDetails.selectedSeats,
      totalAmount: state.bookingDetails.amount
    };

    try {
      const response = await fetch('api/bookings/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });

      if (response.ok) {
        const booking = await response.json();
        alert(`Booking Successful!\nBooking ID: ${booking.bookingId}`);
        this.navigate('bookings');
      } else {
        alert('Payment/Booking failed');
      }
    } catch (e) {
      console.error(e);
    } finally {
      btn.innerHTML = 'Pay Now'; btn.disabled = false;
    }
  },

  async fetchMyBookings() {
    try {
      const response = await fetch('api/bookings/my');
      const bookings = await response.json();
      this.renderBookings(bookings);
    } catch (e) {
      console.error(e);
    }
  },

  renderBookings(myBookings) {
    const list = document.getElementById('my-bookings-list');
    if(myBookings.length === 0) return list.innerHTML = `<p style="color: var(--text-muted);">You have no bookings yet.</p>`;

    list.innerHTML = myBookings.map(b => `<div class="admin-card" style="display: flex; justify-content: space-between; align-items:flex-end;">
        <div><h3>${b.movieTitle || 'Booking'}</h3><p style="color: var(--text-muted); font-size: 0.9rem;">Booking ID: ${b.bookingId}</p>
        <div style="margin-top: 0.5rem; display:grid; grid-template-columns: 1fr 1fr; gap: 1rem; font-size: 0.9rem;"><span>🕒 ${b.showtime}</span><span>💺 Seats: ${b.seatLabels.join(', ')}</span><span>💰 Total: ₹${b.totalAmount}</span></div></div>
        <button class="btn-danger" onclick="app.cancelBooking('${b.bookingId}')">Cancel Ticket</button></div>`).reverse().join('');
  },

  async cancelBooking(id) {
    if(confirm('Are you sure you want to cancel this booking?')) { 
      const response = await fetch('api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id })
      });
      if (response.ok) {
        this.fetchMyBookings();
      } else {
        alert('Cancellation failed');
      }
    }
  }
};

// Check for existing session
fetch('api/auth/me')
  .then(res => res.json())
  .then(user => {
    if (user && user.userId) {
      state.currentUser = user;
    }
    app.navigate('home');
  })
  .catch(() => app.navigate('home'));
