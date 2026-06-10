// === Training Page JavaScript ===
// Storage helpers
function getRegs(){ try { return JSON.parse(localStorage.getItem('trainingRegistrations')||'[]'); } catch(_) { return []; } }
function setRegs(v){ localStorage.setItem('trainingRegistrations', JSON.stringify(v)); }
function getProfile(){ try { return JSON.parse(localStorage.getItem('trainingProfile')||'{}'); } catch(_) { return {}; } }
function setProfile(p){ localStorage.setItem('trainingProfile', JSON.stringify(p)); }
function getApps(){ try { return JSON.parse(localStorage.getItem('masterclassApplications')||'[]'); } catch(_) { return []; } }
function setApps(v){ localStorage.setItem('masterclassApplications', JSON.stringify(v)); }

// Dynamic data from PostgreSQL
let dynamicCourses = [];
let dynamicTutorials = [];
let dynamicGallery = [];

// === TAB NAVIGATION ===
function setupTabs(){
    const links = document.querySelectorAll('#sideNav .nav-link');
    links.forEach(link => {
        link.addEventListener('click', function(e){
            e.preventDefault();
            const targetId = this.getAttribute('data-target');
            
            // Check for Admin Panel click
            if(targetId === '#sec-admin'){
                if(!document.body.classList.contains('admin-active')){
                    const pwd = prompt('Enter Admin Password:');
                    if(pwd !== 'admin123'){
                        if(pwd !== null) alert('Incorrect Password!');
                        return;
                    }
                    document.body.classList.add('admin-active');
                }
            }

            links.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
            
            // Map the target to the actual section IDs
            const sectionMap = {
                '#sec-student': 'student-details-section',
                '#sec-selection': 'courses-section',
                '#sec-tutorials': 'tutorials-section',
                '#sec-confirm': 'applications-section',
                '#sec-why': 'why-section',
                '#sec-recent': 'why-section',
                '#sec-admin': 'admin-section'
            };
            
            const sectionId = sectionMap[targetId] || 'student-details-section';
            const targetEl = document.getElementById(sectionId);
            if(targetEl) targetEl.classList.add('active');
        });
    });
}

// === RENDER COURSES ===
function renderCourses(){
    const grid = document.getElementById('coursesGrid');
    if(!grid) return;
    const list = dynamicCourses;
    if(!list.length){
        grid.innerHTML = '<div class="col-12 text-center py-5"><i class="fas fa-book-open fa-4x text-muted mb-3 d-block"></i><h5 class="text-muted">No courses yet</h5><p class="text-muted">Courses will appear here once added by the admin.</p></div>';
        return;
    }
    const categories = {};
    list.forEach(c => { const cat = c.category||'Other'; if(!categories[cat]) categories[cat]=[]; categories[cat].push(c); });
    let html = '';
    Object.keys(categories).forEach(cat => {
        html += `<div class="col-12 mb-3"><h5 class="category-header"><i class="fas ${categories[cat][0].icon||'fa-graduation-cap'} me-2"></i>${cat}</h5></div>`;
        categories[cat].forEach(c => {
            const lvl = c.level==='Beginner'?'success':c.level==='Intermediate'?'warning':'danger';
            const outline = (c.outline||[]).slice(0,3).map(i=>`<li>${i}</li>`).join('');
            const deleteBtn = document.body.classList.contains('admin-active') ? `<button class="btn btn-outline-danger btn-sm" onclick="deleteCourse(${c.dbId})"><i class="fas fa-trash"></i></button>` : '';
            html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="course-card h-100">
                    <div class="course-card-header">
                        <i class="fas ${c.icon||'fa-graduation-cap'} course-icon"></i>
                        <span class="badge bg-${lvl}">${c.level||'All Levels'}</span>
                    </div>
                    <div class="course-card-body">
                        <h6 class="fw-bold mb-2">${c.title}</h6>
                        <div class="course-meta"><i class="fas fa-clock me-1"></i>${c.duration||'Self-paced'}</div>
                        <div class="course-price">${c.price ? `<span class="badge bg-danger fs-6">NLE ${c.price}</span>` : '<span class="badge bg-success fs-6">FREE</span>'}</div>
                        <ul class="course-outline">${outline}</ul>
                    </div>
                    <div class="course-card-footer">
                        <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="showOutline('${c.title}', ${JSON.stringify(JSON.stringify(c.outline||[]))})"><i class="fas fa-list me-1"></i>Outline</button>
                        <button class="btn btn-sm btn-gradient flex-grow-1" onclick="applyCourse('${c.title}')"><i class="fas fa-check me-1"></i>Apply</button>
                        ${deleteBtn}
                    </div>
                </div>
            </div>`;
        });
    });
    grid.innerHTML = html;
}

// === RENDER TUTORIALS ===
function renderTutorials(){
    const grid = document.getElementById('tutorialsGrid');
    if(!grid) return;
    const list = dynamicTutorials;
    if(!list.length){
        grid.innerHTML = '<div class="col-12 text-center py-5"><i class="fas fa-video fa-4x text-muted mb-3 d-block"></i><h5 class="text-muted">No video tutorials yet</h5><p class="text-muted">Video tutorials will appear here once added by the admin.</p></div>';
        return;
    }
    const categories = {};
    list.forEach(t => { const cat = t.category||'Other'; if(!categories[cat]) categories[cat]=[]; categories[cat].push(t); });
    let html = '';
    Object.keys(categories).sort().forEach(cat => {
        html += `<div class="col-12 mb-3"><h5 class="category-header"><i class="fas ${categories[cat][0].icon||'fa-video'} me-2"></i>${cat}</h5></div>`;
        categories[cat].forEach(t => {
            const embedUrl = `https://www.youtube.com/embed/${t.videoId}`;
            const youtubeUrl = `https://youtu.be/${t.videoId}`;
            const deleteBtn = document.body.classList.contains('admin-active') ? `<button class="btn btn-sm btn-outline-danger" onclick="deleteTutorial(${t.dbId})"><i class="fas fa-trash"></i></button>` : '';
            html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="video-card h-100">
                    <div class="video-wrapper">
                        <iframe src="${embedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
                    </div>
                    <div class="video-info">
                        <h6 class="fw-bold mb-2">${t.title}</h6>
                        <div class="d-flex gap-2 align-items-center">
                            <a href="${youtubeUrl}" target="_blank" class="btn btn-sm btn-outline-danger"><i class="fab fa-youtube me-1"></i>YouTube</a>
                            ${deleteBtn}
                        </div>
                    </div>
                </div>
            </div>`;
        });
    });
    grid.innerHTML = html;
}

// === RENDER GALLERY ===
function renderGallery(){
    const grid = document.getElementById('galleryGrid');
    if(!grid) return;
    const list = dynamicGallery;
    if(!list.length){
        grid.innerHTML = '<div class="col-12 text-center py-5"><i class="fas fa-images fa-4x text-muted mb-3 d-block"></i><h5 class="text-muted">No training gallery items yet</h5><p class="text-muted">Photos and writeups from past training events will appear here.</p></div>';
        return;
    }
    let html = '';
    list.forEach(g => {
        const deleteBtn = document.body.classList.contains('admin-active') ? `<button class="btn btn-sm btn-outline-danger position-absolute top-0 end-0 m-2" onclick="deleteGallery(${g.id})" style="z-index:2"><i class="fas fa-trash"></i></button>` : '';
        html += `
        <div class="col-md-6 col-lg-4 mb-4">
            <div class="gallery-card h-100 position-relative">
                ${deleteBtn}
                <div class="gallery-img-wrapper" onclick="openLightbox('${g.image_url}', '${g.title.replace(/'/g,"\\'")}')">
                    <img src="${g.image_url}" alt="${g.title}" loading="lazy">
                    <div class="gallery-overlay"><i class="fas fa-expand fa-2x"></i></div>
                </div>
                <div class="gallery-info">
                    <h6 class="fw-bold mb-1">${g.title}</h6>
                    ${g.event_date ? `<small class="text-muted d-block mb-2"><i class="fas fa-calendar me-1"></i>${g.event_date}</small>` : ''}
                    ${g.description ? `<p class="small text-muted mb-0">${g.description}</p>` : ''}
                </div>
            </div>
        </div>`;
    });
    grid.innerHTML = html;
}

// === LIGHTBOX ===
function openLightbox(src, title){
    document.getElementById('lightboxImg').src = src;
    document.getElementById('lightboxTitle').textContent = title;
    new bootstrap.Modal(document.getElementById('lightboxModal')).show();
}

// === OUTLINE MODAL ===
function showOutline(title, outlineJson){
    const outline = JSON.parse(outlineJson);
    document.getElementById('outlineTitle').textContent = title + ' - Outline';
    document.getElementById('outlineBody').innerHTML = `<ul>${outline.map(i=>`<li>${i}</li>`).join('')}</ul>`;
    new bootstrap.Modal(document.getElementById('outlineModal')).show();
}

// === APPLY TO COURSE ===
function applyCourse(courseTitle){
    const name = document.getElementById('trName')?.value?.trim();
    const email = document.getElementById('trEmail')?.value?.trim();
    if(!name || !email){
        alert('Please fill your name and email in the Registration tab first.');
        return;
    }
    const apps = getApps();
    if(!apps.some(a => a.email===email && a.courseTitle===courseTitle)){
        apps.unshift({ id: Date.now(), name, email, courseTitle, createdAt: new Date().toISOString() });
        setApps(apps);
    }
    document.getElementById('outlineTitle').textContent = 'Application Submitted';
    document.getElementById('outlineBody').innerHTML = `<p class="mb-2">You have successfully applied for <strong>${courseTitle}</strong>.</p><p>We will contact you soon with details.</p>`;
    new bootstrap.Modal(document.getElementById('outlineModal')).show();
}

// === FETCH DATA FROM DATABASE ===
async function fetchDynamicData(){
    try {
        const [resC, resT, resG] = await Promise.all([
            fetch('/api/courses'), fetch('/api/tutorials'), fetch('/api/gallery')
        ]);
        if(resC.ok){
            const data = await resC.json();
            dynamicCourses = data.map(d => ({
                dbId: d.id, id:'db-'+d.id, title:d.title, level:d.level, duration:d.duration,
                category:d.category, icon:d.icon, price:parseFloat(d.price)||0,
                isFree:d.is_free, outline: d.outline ? JSON.parse(d.outline) : []
            }));
        }
        if(resT.ok){
            const data = await resT.json();
            dynamicTutorials = data.map(d => ({
                dbId: d.id, id:'db-tut-'+d.id, title:d.title, category:d.category,
                videoId:d.video_id, icon:d.icon
            }));
        }
        if(resG.ok){
            dynamicGallery = await resG.json();
        }
    } catch(e){ console.error('Error fetching data:', e); }
    renderCourses(); renderTutorials(); renderGallery(); updateCourseDropdown();
}

// === UPDATE REGISTRATION DROPDOWN ===
function updateCourseDropdown(){
    const select = document.getElementById('trProgram');
    if(!select || !dynamicCourses.length) return;
    const categories = {};
    dynamicCourses.forEach(c => { const cat = c.category||'Other'; if(!categories[cat]) categories[cat]=[]; categories[cat].push(c); });
    let html = '<option value="">Select a masterclass</option>';
    Object.keys(categories).forEach(cat => {
        html += `<optgroup label="🔖 ${cat}">`;
        categories[cat].forEach(c => { html += `<option value="${c.title}">${c.title} (${c.duration})</option>`; });
        html += '</optgroup>';
    });
    select.innerHTML = html;
}

// === ADMIN: ADD COURSE ===
document.getElementById('addCourseForm')?.addEventListener('submit', async function(e){
    e.preventDefault();
    const newCourse = {
        title: document.getElementById('cTitle').value,
        level: document.getElementById('cLevel').value,
        duration: document.getElementById('cDuration').value,
        category: document.getElementById('cCategory').value,
        icon: document.getElementById('cIcon').value || 'fa-graduation-cap',
        price: parseFloat(document.getElementById('cPrice').value) || 0,
        is_free: false,
        outline: document.getElementById('cOutline').value.split(',').map(s=>s.trim())
    };
    try {
        const res = await fetch('/api/courses', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(newCourse) });
        if(res.ok){ alert('Course added!'); this.reset(); fetchDynamicData(); }
        else { const err = await res.json(); alert('Failed: ' + err.error); }
    } catch(err){ alert('Error: ' + err); }
});

// === ADMIN: ADD TUTORIAL ===
document.getElementById('addTutorialForm')?.addEventListener('submit', async function(e){
    e.preventDefault();
    const newTut = {
        title: document.getElementById('tTitle').value,
        category: document.getElementById('tCategory').value,
        videoId: document.getElementById('tVideoId').value,
        icon: 'fa-video'
    };
    try {
        const res = await fetch('/api/tutorials', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(newTut) });
        if(res.ok){ alert('Tutorial added!'); this.reset(); fetchDynamicData(); }
        else { const err = await res.json(); alert('Failed: ' + err.error); }
    } catch(err){ alert('Error: ' + err); }
});

// === ADMIN: ADD GALLERY ITEM ===
document.getElementById('addGalleryForm')?.addEventListener('submit', async function(e){
    e.preventDefault();
    const item = {
        title: document.getElementById('gTitle').value,
        description: document.getElementById('gDescription').value,
        image_url: document.getElementById('gImageUrl').value,
        event_date: document.getElementById('gEventDate').value
    };
    try {
        const res = await fetch('/api/gallery', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(item) });
        if(res.ok){ alert('Gallery item added!'); this.reset(); fetchDynamicData(); }
        else { const err = await res.json(); alert('Failed: ' + err.error); }
    } catch(err){ alert('Error: ' + err); }
});

// === DELETE FUNCTIONS ===
async function deleteCourse(id){
    if(!confirm('Delete this course?')) return;
    try { await fetch(`/api/courses/${id}`, {method:'DELETE'}); fetchDynamicData(); } catch(e){ alert('Error: '+e); }
}
async function deleteTutorial(id){
    if(!confirm('Delete this tutorial?')) return;
    try { await fetch(`/api/tutorials/${id}`, {method:'DELETE'}); fetchDynamicData(); } catch(e){ alert('Error: '+e); }
}
async function deleteGallery(id){
    if(!confirm('Delete this gallery item?')) return;
    try { await fetch(`/api/gallery/${id}`, {method:'DELETE'}); fetchDynamicData(); } catch(e){ alert('Error: '+e); }
}

// === ADMIN TOGGLE ===
function toggleAdmin(){
    const pwd = prompt('Enter Admin Password:');
    if(pwd === 'admin123'){
        document.body.classList.toggle('admin-active');
        alert(document.body.classList.contains('admin-active') ? 'Admin Mode Enabled' : 'Admin Mode Disabled');
        renderCourses(); renderTutorials(); renderGallery();
    } else if(pwd !== null){ alert('Incorrect Password!'); }
}

// === TRAINING MODE SELECTION ===
document.addEventListener('click', function(e){
    const modeCard = e.target.closest('.training-mode-card');
    if(modeCard){
        document.querySelectorAll('.training-mode-card').forEach(c => c.classList.remove('selected'));
        modeCard.classList.add('selected');
        document.getElementById('trMode').value = modeCard.getAttribute('data-mode');
        document.getElementById('modeError').style.display = 'none';
    }
});

// === REGISTRATION FORM ===
document.getElementById('trainingRegisterForm')?.addEventListener('submit', async function(e){
    e.preventDefault();
    const name = document.getElementById('trName').value.trim();
    const email = document.getElementById('trEmail').value.trim();
    const phone = document.getElementById('trPhone').value.trim();
    const location = document.getElementById('trLocation').value.trim();
    const trainingMode = document.getElementById('trMode').value.trim();
    const program = document.getElementById('trProgram').value.trim();
    const schedule = document.getElementById('trSchedule').value.trim();
    const notes = document.getElementById('trNotes').value.trim();
    const payment = document.getElementById('trPayment').value.trim();

    if(!trainingMode){ document.getElementById('modeError').style.display = 'block'; alert('Please select a training mode'); return; }
    if(!name || !email || !program || !schedule || !payment) return;

    const regs = getRegs();
    regs.unshift({ id: Date.now(), name, email, phone, location, trainingMode, program, schedule, notes, payment, createdAt: new Date().toISOString() });
    setRegs(regs);
    setProfile({ name, email, phone, location, schedule, trainingMode });

    try {
        if(typeof sendMasterclassEmail === 'function'){
            await sendMasterclassEmail({ name, email, phone, location, trainingMode: trainingMode==='offline'?'Offline':'Online', masterclass: program, schedule, notes });
        }
    } catch(err){ console.error('Email error:', err); }

    e.target.reset();
    document.querySelectorAll('.training-mode-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('trMode').value = '';
    document.getElementById('trSuccess').classList.remove('d-none');
    setTimeout(()=> document.getElementById('trSuccess').classList.add('d-none'), 3000);
});

// === INIT ===
document.addEventListener('DOMContentLoaded', function(){
    setupTabs();
    // Prefill profile
    const p = getProfile();
    if(p.name) document.getElementById('trName').value = p.name;
    if(p.email) document.getElementById('trEmail').value = p.email;
    if(p.phone) document.getElementById('trPhone').value = p.phone;
    if(p.location) document.getElementById('trLocation').value = p.location;
    if(p.trainingMode){
        document.getElementById('trMode').value = p.trainingMode;
        document.querySelectorAll('.training-mode-card').forEach(c => {
            if(c.getAttribute('data-mode') === p.trainingMode) c.classList.add('selected');
        });
    }
    fetchDynamicData();
});
