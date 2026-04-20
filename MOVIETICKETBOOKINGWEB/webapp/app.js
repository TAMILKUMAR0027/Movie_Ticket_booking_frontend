// Mock Database
const DB = {
  users: [
    { name: 'Bruce Wayne', email: 'super@admin.com', password: 'admin', role: 'SUPER_ADMIN' },
    { name: 'Tony Stark', email: 'theatre@admin.com', password: 'admin', role: 'THEATRE_ADMIN', theatreId: 1 },
    { name: 'Peter Parker', email: 'user@docs.com', password: 'user', role: 'USER' }
  ],
  movies: [
    { id: 'm1', title: 'Inception (English)', genre: 'Sci-Fi', tags: ['Sci-Fi', 'Action'], poster: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&q=80' },
    { id: 'm2', title: 'Interstellar (English)', genre: 'Sci-Fi', tags: ['Sci-Fi', 'Drama'], poster: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=600&q=80' }
  ],
  theatres: [
    { id: 1, name: 'Salem Rox', city: 'Salem', adminEmail: 'theatre@admin.com' },
    { id: 2, name: 'INOX Chennai', city: 'Chennai', adminEmail: null }
  ],
  showtimes: [
    { theatreId: 1, movieId: 'm1', times: ['10:00 AM', '01:30 PM'] },
    { theatreId: 1, movieId: 'm2', times: ['11:00 AM'] },
    { theatreId: 2, movieId: 'm1', times: ['09:30 AM'] }
  ],
  bookings: []
};

// State
const state = {
  currentUser: null,
  currentView: 'home',
  bookingDetails: { movie: null, theatre: null, showtime: null, ticketCount: 2, selectedSeats: [], amount: 0 }
};

const app = {
  navigate(viewId) {
    if (viewId === 'home' && state.currentUser) {
      if (state.currentUser.role === 'SUPER_ADMIN') viewId = 'superadmin';
      else if (state.currentUser.role === 'THEATRE_ADMIN') viewId = 'theatreadmin';
    }

    document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
    
    const target = document.getElementById(`view-${viewId}`);
    if(target) target.classList.remove('hidden');
    
    state.currentView = viewId;
    this.updateNav();

    if (viewId === 'home') this.renderMovies(DB.movies);
    if (viewId === 'checkout') this.renderCheckout();
    if (viewId === 'bookings') this.renderBookings();
    if (viewId === 'profile') this.renderProfile();
    if (viewId === 'superadmin') this.renderSaAssignments();
    if (viewId === 'theatreadmin') {
      const t = DB.theatres.find(x => x.id === state.currentUser.theatreId);
      document.getElementById('theatre-admin-subtitle').innerText = `Managing: ${t ? t.name : 'Unknown'}`;
      this.renderTaMovies();
      this.renderTaOfficers();
    }
  },

  updateNav() {
    const actions = document.getElementById('nav-actions');
    const search = document.getElementById('search-container');
    
    search.style.display = (state.currentView === 'home') ? 'block' : 'none';

    if (state.currentUser) {
      if(state.currentUser.role === 'USER') {
        actions.innerHTML = `
          <button onclick="app.navigate('bookings')" style="margin-right: 1rem; color: var(--accent-cyan)">My Bookings</button>
          <button onclick="app.navigate('profile')" style="margin-right: 1rem;">Profile</button>
          <button class="btn-primary" onclick="app.logout()">Logout</button>
        `;
      } else {
        actions.innerHTML = `
          <button onclick="app.navigate('profile')" style="margin-right: 1rem;">Profile</button>
          <button class="btn-primary" onclick="app.logout()">Logout</button>
        `;
      }
    } else {
      actions.innerHTML = `<button onclick="app.navigate('login')">Sign In</button><button class="btn-primary" onclick="app.navigate('register')">Sign Up</button>`;
    }
  },

  switchTab(domain, tabId) {
    const view = document.getElementById(`view-${domain}admin`);
    view.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
    view.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabId).classList.add('active');
  },

  // Auth & Profile
  login() {
    const email = document.getElementById('login-email').value;
    const user = DB.users.find(u => u.email === email) || { name: 'Demo User', email, role: email.includes('super') ? 'SUPER_ADMIN' : email.includes('theatre') ? 'THEATRE_ADMIN' : 'USER', theatreId: email.includes('theatre') ? 1 : null };
    state.currentUser = user;
    this.navigate('home');
  },

  logout() {
    state.currentUser = null;
    this.navigate('login');
  },

  renderProfile() {
    document.getElementById('prof-email').value = state.currentUser.email;
    document.getElementById('prof-name').value = state.currentUser.name || '';
    document.getElementById('prof-role').value = state.currentUser.role.replace('_', ' ');
  },

  updateProfile() {
    const newName = document.getElementById('prof-name').value;
    const newEmail = document.getElementById('prof-email').value;
    
    state.currentUser.name = newName;
    state.currentUser.email = newEmail;
    
    // In actual app we update the DB.users array too
    const dbUser = DB.users.find(u => u.email === state.currentUser.email);
    if(dbUser) { dbUser.name = newName; dbUser.email = newEmail; }

    alert("Profile updated successfully!");
    this.updateNav();
  },

  // Movie Browsing
  searchMovies(query) {
    if(!query) return this.renderMovies(DB.movies);
    const q = query.toLowerCase();
    this.renderMovies(DB.movies.filter(m => m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q) || m.tags.some(t => t.toLowerCase().includes(q))));
  },

  renderMovies(moviesList) {
    const container = document.getElementById('movie-grid-container');
    const noneFound = document.getElementById('no-search-results');
    
    if(moviesList.length === 0) { container.style.display = 'none'; noneFound.style.display = 'block'; return; }
    container.style.display = 'grid'; noneFound.style.display = 'none';

    container.innerHTML = moviesList.map(m => `
      <div class="movie-card"><div class="movie-poster"><img src="${m.poster}"></div>
      <div class="movie-info"><h3>${m.title}</h3>
      <div class="tags">${m.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <button class="book-btn" onclick="app.selectMovie('${m.id}')">Book Tickets</button></div></div>
    `).join('');
  },

  selectMovie(movieId) {
    if(!state.currentUser) return alert("Please login to book tickets") || this.navigate('login');
    const movie = DB.movies.find(m => m.id === movieId);
    state.bookingDetails.movie = movie;
    document.getElementById('selected-movie-title').innerText = movie.title;
    
    const playing = DB.showtimes.filter(s => s.movieId === movieId);
    const container = document.getElementById('theatre-list-container');
    
    if(playing.length === 0) container.innerHTML = `<p>No theatres currently playing this movie.</p>`;
    else {
      container.innerHTML = playing.map(p => {
        const theatre = DB.theatres.find(t => t.id === p.theatreId);
        if(!theatre) return '';
        return `<div class="theatre-card"><h3 style="font-size: 1.2rem;">${theatre.name} <span style="color:var(--text-muted); font-size:0.9rem;">${theatre.city}</span></h3>
              <div class="showtimes">${p.times.map(t => `<button class="showtime-btn" onclick="app.selectShowtime(${theatre.id}, '${t}')">${t}</button>`).join('')}</div></div>`;
      }).join('');
    }
    this.navigate('theatres');
  },

  selectShowtime(tId, time) {
    state.bookingDetails.theatre = DB.theatres.find(t => t.id === tId);
    state.bookingDetails.showtime = time;
    document.getElementById('seat-theatre-title').innerText = state.bookingDetails.theatre.name;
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
    this.renderSeats(); this.updateTotal();
  },

  renderSeats() {
    const grid = document.getElementById('seat-grid');
    const rows = ['A','B','C','D','E','F','G'];
    let html = '';
    const seed = state.bookingDetails.theatre.id + state.bookingDetails.showtime.length;

    rows.forEach((r, rIdx) => {
      html += `<div class="seat-row"><div class="seat-row-label">${r}</div>`;
      for(let i=1; i<=12; i++) {
        if(i===5||i===9) html+=`<div style="width: 20px;"></div>`;
        let status = ((rIdx * 12 + i) % seed === 3) ? 'booked' : 'available';
        html += `<div class="seat ${status}" id="seat-${r}${i}" onclick="app.toggleSeat('${r}', ${i})">${i}</div>`;
      }
      html += `</div>`;
    });
    grid.innerHTML = html;
  },

  toggleSeat(row, num) {
    const seatId = `${row}${num}`;
    const el = document.getElementById(`seat-${seatId}`);
    if(el.classList.contains('booked')) return;
    
    if(el.classList.contains('selected')) {
      el.classList.remove('selected');
      state.bookingDetails.selectedSeats = state.bookingDetails.selectedSeats.filter(s => s !== seatId);
    } else {
      if(state.bookingDetails.selectedSeats.length >= state.bookingDetails.ticketCount) return alert(`You can only select ${state.bookingDetails.ticketCount} seats.`);
      el.classList.add('selected');
      state.bookingDetails.selectedSeats.push(seatId);
    }
    this.updateTotal();
  },

  updateTotal() {
    let total = 0; state.bookingDetails.selectedSeats.forEach(s => { total += ['A','B'].includes(s[0]) ? 250 : 150; });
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

  processPayment() {
    const btn = document.getElementById('btn-pay');
    btn.innerHTML = 'Processing...'; btn.disabled = true;
    setTimeout(() => {
      const bkgId = `BKG${Math.floor(Math.random()*100000)}`;
      DB.bookings.push({ id: bkgId, userEmail: state.currentUser.email, theatreId: state.bookingDetails.theatre.id, movieTitle: state.bookingDetails.movie.title, theatreName: state.bookingDetails.theatre.name, showtime: state.bookingDetails.showtime, seats: state.bookingDetails.selectedSeats.join(', '), total: state.bookingDetails.amount });
      alert(`Booking Successful!\nBooking ID: ${bkgId}`);
      btn.innerHTML = 'Pay Now'; btn.disabled = false;
      this.navigate('bookings');
    }, 1500);
  },

  renderBookings() {
    const list = document.getElementById('my-bookings-list');
    const myBookings = DB.bookings.filter(b => b.userEmail === state.currentUser.email);
    if(myBookings.length === 0) return list.innerHTML = `<p style="color: var(--text-muted);">You have no bookings yet.</p>`;

    list.innerHTML = myBookings.map(b => `<div class="admin-card" style="display: flex; justify-content: space-between; align-items:flex-end;">
        <div><h3>${b.movieTitle}</h3><p style="color: var(--text-muted); font-size: 0.9rem;">Booking ID: ${b.id}</p>
        <div style="margin-top: 0.5rem; display:grid; grid-template-columns: 1fr 1fr; gap: 1rem; font-size: 0.9rem;"><span>📍 ${b.theatreName}</span><span>🕒 ${b.showtime}</span><span>💺 Seats: ${b.seats}</span><span>💰 Total: ₹${b.total}</span></div></div>
        <button class="btn-danger" onclick="app.cancelBooking('${b.id}')">Cancel Ticket</button></div>`).reverse().join('');
  },

  cancelBooking(id) {
    if(confirm('Are you sure you want to cancel this booking?')) { DB.bookings = DB.bookings.filter(b => b.id !== id); this.renderBookings(); }
  },

  // SUPER ADMIN features
  renderSaAssignments() {
    const tbody = document.getElementById('theatre-assignments-tbody');
    tbody.innerHTML = DB.theatres.map(t => {
      let actionBtn = t.adminEmail 
        ? `<button class="btn-warning" onclick="app.removeAdmin(${t.id})">Remove Admin</button>`
        : `<button class="btn-primary" style="padding: 0.4rem 0.8rem!important" onclick="app.promptAssignAdmin(${t.id}, '${t.name}')">Assign Admin</button>`;
      
      return `<tr><td>${t.id}</td><td>${t.name}</td><td>${t.city}</td><td style="color: ${t.adminEmail ? 'var(--text-main)' : 'var(--text-muted)'}">${t.adminEmail || 'Unassigned'}</td><td>
          <div style="display:flex; gap:0.5rem">${actionBtn} <button class="btn-danger" onclick="app.removeTheatre(${t.id})">Remove Theatre</button></div>
        </td></tr>`;
    }).join('');
  },

  createTheatre() {
    const name = document.getElementById('create-t-name').value;
    const city = document.getElementById('create-t-city').value;
    const nId = DB.theatres.length ? Math.max(...DB.theatres.map(t=>t.id)) + 1 : 1;
    DB.theatres.push({ id: nId, name, city, adminEmail: null });
    alert(`Theatre ${name} created!`);
    document.getElementById('create-t-name').value = ''; document.getElementById('create-t-city').value = '';
    this.renderSaAssignments();
    this.switchTab('super', 'sa-manage');
  },

  removeTheatre(id) {
    if(confirm('Are you sure you want to delete this theatre?')) { DB.theatres = DB.theatres.filter(t => t.id !== id); this.renderSaAssignments(); }
  },

  promptAssignAdmin(id, name) {
    document.getElementById('assign-t-id').value = id;
    document.getElementById('assign-t-name').innerText = name;
    document.getElementById('assign-t-email').value = '';
    document.getElementById('assign-modal').classList.add('active');
  },

  assignAdminSubmit() {
    const id = parseInt(document.getElementById('assign-t-id').value);
    const email = document.getElementById('assign-t-email').value;
    const theatre = DB.theatres.find(t => t.id === id);
    if(theatre) {
      theatre.adminEmail = email;
      // create user profile if not exist
      if(!DB.users.find(u=>u.email === email)) DB.users.push({ name: 'Admin', email, password: 'admin', role: 'THEATRE_ADMIN', theatreId: id });
    }
    document.getElementById('assign-modal').classList.remove('active');
    this.renderSaAssignments();
  },

  removeAdmin(id) {
    const t = DB.theatres.find(t => t.id === id);
    if(t) { t.adminEmail = null; this.renderSaAssignments(); }
  },

  // THEATRE ADMIN features
  renderTaMovies() {
    const tId = state.currentUser.theatreId;
    const myShows = DB.showtimes.filter(s => s.theatreId === tId);
    const tbody = document.getElementById('ta-movies-tbody');
    
    tbody.innerHTML = myShows.map(s => {
      const m = DB.movies.find(x => x.id === s.movieId);
      if(!m) return '';
      return `<tr><td>${m.title}</td><td>${m.genre}</td><td>${m.tags[1] || '-'}</td><td>${s.times.join(', ')}</td>
        <td><div style="display:flex; gap:0.5rem">
          <button class="btn-warning" onclick="app.promptUpdateMovie('${m.id}')">Edit</button>
          <button class="btn-danger" onclick="app.deleteMovie('${m.id}')">Delete</button>
        </div></td></tr>`;
    }).join('');

    // Update Stats
    const tBookings = DB.bookings.filter(b => b.theatreId === tId);
    let rev = 0; tBookings.forEach(b => rev += b.total);
    const statsContainer = document.getElementById('ta-stats');
    statsContainer.innerHTML = `<div class="stat-card"><h3>${myShows.length}</h3><p>Active Movies</p></div><div class="stat-card"><h3 style="color: var(--accent-cyan)">₹${rev}</h3><p>Revenue Generated</p></div>`;
  },

  promptUpdateMovie(id) {
    const m = DB.movies.find(x => x.id === id);
    const shows = DB.showtimes.find(s => s.movieId === id && s.theatreId === state.currentUser.theatreId);
    if(!m || !shows) return;
    
    document.getElementById('am-id').value = id;
    document.getElementById('am-modal-title').innerText = "Update Movie";
    // Extract title back from 'Name (Lang)' if possible, quick hack for prototype
    document.getElementById('add-title').value = m.title; 
    document.getElementById('add-lang').value = m.tags[1] || '';
    document.getElementById('add-genre').value = m.genre;
    document.getElementById('add-showtimes').value = shows.times.join(', ');
    
    document.getElementById('add-movie-modal').classList.add('active');
  },

  saveMovie() {
    const id = document.getElementById('am-id').value;
    const title = document.getElementById('add-title').value;
    const lang = document.getElementById('add-lang').value;
    const genre = document.getElementById('add-genre').value;
    const timesRaw = document.getElementById('add-showtimes').value;
    const timesArray = timesRaw.split(',').map(t => t.trim()).filter(t=>t);

    if(id) { // UPDATE
      const m = DB.movies.find(x => x.id === id);
      m.title = title; m.genre = genre; m.tags = [genre, lang];
      const s = DB.showtimes.find(x => x.movieId === id && x.theatreId === state.currentUser.theatreId);
      if(s) s.times = timesArray;
    } else { // ADD
      const newId = 'm' + Date.now();
      DB.movies.push({ id: newId, title: title, genre: genre, tags: [genre, lang], poster: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=600&q=80' });
      DB.showtimes.push({ theatreId: state.currentUser.theatreId, movieId: newId, times: timesArray });
    }
    
    document.getElementById('add-movie-modal').classList.remove('active');
    document.getElementById('add-movie-form').reset();
    document.getElementById('am-id').value = '';
    document.getElementById('am-modal-title').innerText = "Add New Movie";
    this.renderTaMovies();
  },

  deleteMovie(id) {
    if(confirm('Are you sure you want to delete this movie from your theatre?')) {
       // Remove mapping
       DB.showtimes = DB.showtimes.filter(s => !(s.movieId === id && s.theatreId === state.currentUser.theatreId));
       this.renderTaMovies();
    }
  },

  renderTaOfficers() {
    const tbody = document.getElementById('ta-officers-tbody');
    const myOfficers = DB.users.filter(u => u.role === 'OFFICER' && u.theatreId === state.currentUser.theatreId);
    
    tbody.innerHTML = myOfficers.map(o => `<tr><td>${o.name}</td><td>${o.email}</td><td><button class="btn-danger" onclick="app.removeOfficer('${o.email}')">Remove</button></td></tr>`).join('');
  },

  createOfficer() {
    const name = document.getElementById('off-name').value;
    const email = document.getElementById('off-email').value;
    DB.users.push({ name, email, password: 'password', role: 'OFFICER', theatreId: state.currentUser.theatreId });
    document.getElementById('off-name').value = ''; document.getElementById('off-email').value = '';
    alert('Officer Registered');
    this.renderTaOfficers();
  },

  removeOfficer(email) {
    if(confirm('Remove this officer?')) { DB.users = DB.users.filter(u => u.email !== email); this.renderTaOfficers(); }
  }
};

app.navigate('home');
