function isLoggedIn() {
  return !!localStorage.getItem('username');
}

if (window.location.pathname.includes('login.html')) {
  if (isLoggedIn()) {
    window.location.href = 'home.html';
  }
} else if (window.location.pathname.includes('home.html')) {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
  }
}

// login\logout funcs

function login() {
  const username = document.getElementById('username').value.trim();
  if (!username) {
    alert('Please enter a username');
    return;
  }
  localStorage.setItem('username', username);
  window.location.href = 'home.html';
}

function logout() {
  localStorage.removeItem('username');
  localStorage.removeItem('likedPosts');
  window.location.href = 'login.html';
}

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

// Likes saved in localStorage
function getLikedPosts() {
  return JSON.parse(localStorage.getItem('likedPosts') || '{}');
}
function saveLikedPosts(likes) {
  localStorage.setItem('likedPosts', JSON.stringify(likes));
}

// fetching posts todisplay
async function fetchPosts() {
  try {
    const res = await fetch(`${API_URL}?_limit=5`);
    const posts = await res.json();
    renderPosts(posts);
  } catch (err) {
    alert('Failed to fetch posts');
  }
}

// rendering posts with like, update, delete buttons
function renderPosts(posts) {
  const container = document.getElementById('postsContainer');
  container.innerHTML = '';
  const likedPosts = getLikedPosts();

  posts.forEach(post => {
    const postDiv = document.createElement('div');
    postDiv.className = 'post';
    postDiv.dataset.id = post.id;

    const liked = likedPosts[post.id] || false;

    postDiv.innerHTML = `
      <h4>${escapeHtml(post.title)}</h4>
      <p>${escapeHtml(post.body)}</p>
      <button onclick="toggleLike(${post.id}, this)">${liked ? '❤️ Liked' : '🤍 Like'}</button>
      <button onclick="showEditForm(${post.id})">Edit</button>
      <button onclick="deletePost(${post.id})">Delete</button>
      <div id="editForm-${post.id}" style="display:none; margin-top:10px;">
        <input type="text" id="editTitle-${post.id}" value="${escapeHtml(post.title)}" />
        <textarea id="editBody-${post.id}">${escapeHtml(post.body)}</textarea>
        <button onclick="updatePost(${post.id})">Save</button>
        <button onclick="hideEditForm(${post.id})">Cancel</button>
      </div>
      <hr/>
    `;
    container.appendChild(postDiv);
  });
}

// escaping html
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[m]);
}

// liking post
function toggleLike(postId, btn) {
  const likedPosts = getLikedPosts();
  if (likedPosts[postId]) {
    delete likedPosts[postId];
    btn.textContent = '🤍 Like';
  } else {
    likedPosts[postId] = true;
    btn.textContent = '❤️ Liked';
  }
  saveLikedPosts(likedPosts);
}
// editing form
function showEditForm(postId) {
  document.getElementById(`editForm-${postId}`).style.display = 'block';
}
function hideEditForm(postId) {
  document.getElementById(`editForm-${postId}`).style.display = 'none';
}

// updating post using patch
async function updatePost(postId) {
  const newTitle = document.getElementById(`editTitle-${postId}`).value.trim();
  const newBody = document.getElementById(`editBody-${postId}`).value.trim();
  if (!newTitle || !newBody) {
    alert('Title and body cannot be empty');
    return;
  }
  try {
    const res = await fetch(`${API_URL}/${postId}`, {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({title: newTitle, body: newBody})
    });
    if (res.ok) {
      alert('Post updated (note: JSONPlaceholder doesn’t persist changes)');
      hideEditForm(postId);
      fetchPosts();
    } else {
      alert('Failed to update post');
    }
  } catch {
    alert('Failed to update post');
  }
}

// deleting post
async function deletePost(postId) {
  if (!confirm('Are you sure you want to delete this post?')) return;
  try {
    const res = await fetch(`${API_URL}/${postId}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      alert('Post deleted (note: JSONPlaceholder doesn’t persist changes)');
      fetchPosts();
    } else {
      alert('Failed to delete post');
    }
  } catch {
    alert('Failed to delete post');
  }
}

// creating post

function createPost() {
  const content = document.getElementById('newPostContent').value.trim();

  if (!content) {
    alert("Post content cannot be empty!");
    return;
  }

  const postData = {
    title: content.substring(0, 30), // take first 30 characters as default title
    body: content,
    userId: 1 // or whoever is logged in
  };

  fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST',
    body: JSON.stringify(postData),
    headers: {
      'Content-type': 'application/json; charset=UTF-8',
    },
  })
    .then(response => {
      if (!response.ok) throw new Error("Failed to create post");
      return response.json();
    })
    .then(post => {
      // DOM Manipulation ?
      console.log("Post created:", post);
    })
    .catch(error => {
      console.error(error);
      alert("Error creating post.");
    });
}


// Displaying username and fetching posts
if (window.location.pathname.includes('home.html')) {
  const username = localStorage.getItem('username');
  document.getElementById('usernameDisplay').textContent = username || '';
  fetchPosts();
}
