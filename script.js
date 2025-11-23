       if (localStorage.getItem('isLoggedIn') !== 'true') {
            window.location.href = 'login.html';
        }
        const postsContainer = document.getElementById('postsContainer');
        const postForm = document.getElementById('postForm');
        const searchInput = document.getElementById('searchInput');
        const themeToggle = document.getElementById('themeToggle');
        const logoutBtn = document.getElementById('logoutBtn');
        const headerLogoutBtn = document.getElementById('headerLogoutBtn');
        const profileName = document.getElementById('profileName');
        const profileEmail = document.getElementById('profileEmail');
        const postsCount = document.getElementById('postsCount');
        const likesCount = document.getElementById('likesCount');
        const friendsCount = document.getElementById('friendsCount');
        const modalUserName = document.getElementById('modalUserName');
        const createModal = document.getElementById('createModal');
        const createModalContent = document.getElementById('createModalContent');
        const closeCreateModal = document.getElementById('closeCreateModal');
        const createPostBtn = document.getElementById('createPostBtn');
        const addImageBtn = document.getElementById('addImageBtn');
        const imagePreview = document.getElementById('imagePreview');
        const previewImage = document.getElementById('previewImage');
        const removeImage = document.getElementById('removeImage');
        const submitPostBtn = document.getElementById('submitPostBtn');
        const filterDropdownBtn = document.getElementById('filterDropdownBtn');
        const filterDropdown = document.getElementById('filterDropdown');
        const filterOptions = document.querySelectorAll('.filter-option');
        const menuToggleBtn = document.getElementById('menuToggleBtn');
        const sidebar = document.getElementById('sidebar');
        const sidebarBackdrop = document.getElementById('sidebarBackdrop');
        const editProfileBtn = document.getElementById('editProfileBtn');
        const emptyStateCreateBtn = document.getElementById('emptyStateCreateBtn');

        let currentSort = 'latest';
        let isSidebarOpen = false;

        document.addEventListener('DOMContentLoaded', function() {
            const userData = JSON.parse(localStorage.getItem('user'));
            if (userData) {
                profileName.textContent = userData.name;
                profileEmail.textContent = userData.email;
                modalUserName.textContent = userData.name;
            }
            
            loadPosts();
            updateProfileStats();
            
            if (localStorage.getItem('darkMode') === 'true') {
                document.documentElement.classList.add('dark');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
            
            postForm.addEventListener('submit', createPost);
            searchInput.addEventListener('input', loadPosts);
            themeToggle.addEventListener('click', toggleTheme);
            logoutBtn.addEventListener('click', logout);
            headerLogoutBtn.addEventListener('click', logout);
            
            filterDropdownBtn.addEventListener('click', toggleFilterDropdown);
            filterOptions.forEach(option => {
                option.addEventListener('click', function() {
                    const sort = this.dataset.sort;
                    setSortOption(sort);
                    filterDropdown.classList.add('hidden');
                });
            });
            
            document.addEventListener('click', function(e) {
                if (filterDropdown && filterDropdownBtn && !filterDropdownBtn.contains(e.target) && !filterDropdown.contains(e.target)) {
                    filterDropdown.classList.add('hidden');
                }
            });
            
            if (createPostBtn) {
                createPostBtn.addEventListener('click', openCreateModal);
            }
            
            if (emptyStateCreateBtn) {
                emptyStateCreateBtn.addEventListener('click', openCreateModal);
            }
            
            closeCreateModal.addEventListener('click', closeCreateModalFunc);
            createModal.addEventListener('click', function(e) {
                if (e.target === createModal) {
                    closeCreateModalFunc();
                }
            });
            
            addImageBtn.addEventListener('click', function() {
                const imageUrl = prompt('Enter image URL:');
                if (imageUrl) {
                    showImagePreview(imageUrl);
                }
            });
            
            removeImage.addEventListener('click', function() {
                hideImagePreview();
            });
            
            document.querySelectorAll('.emoji-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const textarea = document.getElementById('postText');
                    textarea.value += this.dataset.emoji;
                    textarea.focus();
                });
            });
            
            menuToggleBtn.addEventListener('click', toggleSidebar);
            sidebarBackdrop.addEventListener('click', closeSidebar);
            
            editProfileBtn.addEventListener('click', function() {
                alert('Edit profile functionality would go here');
            });
            
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    closeCreateModalFunc();
                    if(filterDropdown) filterDropdown.classList.add('hidden');
                    closeSidebar();
                }
            });

            setSortOption(currentSort, false); 
        });

        function toggleSidebar() {
            if (isSidebarOpen) {
                closeSidebar();
            } else {
                openSidebar();
            }
        }

        function openSidebar() {
            sidebar.classList.remove('-translate-x-full');
            sidebarBackdrop.classList.remove('hidden');
            isSidebarOpen = true;
        }

        function closeSidebar() {
            sidebar.classList.add('-translate-x-full');
            sidebarBackdrop.classList.add('hidden');
            isSidebarOpen = false;
        }

        function toggleFilterDropdown() {
            if(filterDropdown) filterDropdown.classList.toggle('hidden');
        }

        function setSortOption(sort, reload = true) {
            currentSort = sort;
            
            const sortText = {
                'latest': 'Latest',
                'oldest': 'Oldest', 
                'most-liked': 'Most Liked'
            };
            
            if (filterDropdownBtn) {
                filterDropdownBtn.innerHTML = `
                    <i class="fas fa-filter"></i>
                    <span>${sortText[sort]}</span>
                    <i class="fas fa-chevron-down text-xs"></i>
                `;
            }
            
            if (reload) loadPosts();
        }

        function getCurrentUser() {
            return JSON.parse(localStorage.getItem('user'));
        }

        function getUserPostsKey() {
            return 'posts_all'; 
        }

        function openCreateModal() {
            createModal.classList.remove('hidden');
            setTimeout(() => {
                createModalContent.classList.remove('scale-95', 'opacity-0');
                createModalContent.classList.add('scale-100', 'opacity-100');
            }, 10);
            
            postForm.reset();
            hideImagePreview();
            document.getElementById('postText').focus();
        }

        function closeCreateModalFunc() {
            createModalContent.classList.remove('scale-100', 'opacity-100');
            createModalContent.classList.add('scale-95', 'opacity-0');
            
            setTimeout(() => {
                createModal.classList.add('hidden');
            }, 300);
        }

        function showImagePreview(url) {
            previewImage.src = url;
            imagePreview.classList.remove('hidden');
        }

        function hideImagePreview() {
            imagePreview.classList.add('hidden');
            previewImage.src = '';
        }

        function createPost(e) {
            e.preventDefault();
            
            const postText = document.getElementById('postText').value;
            const postImage = previewImage.src || '';
            
            if (!postText.trim() && !postImage) {
                showNotification('Post content cannot be empty!', 'red');
                return;
            }
            
            const originalText = submitPostBtn.innerHTML;
            submitPostBtn.disabled = true;
            submitPostBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i><span>Posting...</span>';
            
            setTimeout(() => {
                const user = getCurrentUser();
                const newPost = {
                    id: Date.now(),
                    text: postText.trim(),
                    image: postImage,
                    timestamp: new Date().toISOString(),
                    author: user.name, 
                    authorEmail: user.email, 
                    likes: 0,
                    comments: [], 
                    isLiked: false
                };
                
                const posts = getPosts();
                posts.unshift(newPost);
                localStorage.setItem(getUserPostsKey(), JSON.stringify(posts));
                
                postForm.reset();
                hideImagePreview();
                closeCreateModalFunc();
                
                loadPosts();
                updateProfileStats();
                
                submitPostBtn.disabled = false;
                submitPostBtn.innerHTML = originalText;
                
                showNotification('Post created successfully!');
            }, 1000);
        }
        function showNotification(message, type = 'green') {
            const color = type === 'red' ? 'bg-red-500' : 'bg-green-500';
            const icon = type === 'red' ? 'fa-exclamation-circle' : 'fa-check-circle';

            const notification = document.createElement('div');
            notification.className = `fixed top-4 right-4 ${color} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300`;
            notification.innerHTML = `
                <div class="flex items-center space-x-2">
                    <i class="fas ${icon}"></i>
                    <span>${message}</span>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.remove('translate-x-full');
            }, 10);
            
            setTimeout(() => {
                notification.classList.add('translate-x-full');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }

        function getPosts() {
            const postsJSON = localStorage.getItem(getUserPostsKey());
            return postsJSON ? JSON.parse(postsJSON) : [];
        }

        function updateProfileStats() {
            const userEmail = getCurrentUser()?.email;
            const allPosts = getPosts();
            
            const userPosts = allPosts.filter(post => post.authorEmail === userEmail); 
            const totalPosts = userPosts.length;

            const totalLikes = userPosts.reduce((sum, post) => sum + post.likes, 0); 
            
            if(postsCount) postsCount.textContent = totalPosts;
            if(likesCount) likesCount.textContent = totalLikes;
            if(friendsCount) friendsCount.textContent = 0; 
        }

        function filterPostsBySearch(posts) {
            const query = searchInput.value.toLowerCase().trim();
            if (!query) return posts;
            
            return posts.filter(post => 
                post.text.toLowerCase().includes(query) || 
                post.author.toLowerCase().includes(query)
            );
        }

        function sortPostsByOption(posts) {
            switch (currentSort) {
                case 'oldest':
                    return [...posts].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
                case 'most-liked':
                    return [...posts].sort((a, b) => b.likes - a.likes);
                case 'latest':
                default:
                    return [...posts].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            }
        }

        function timeSince(date) {
            const seconds = Math.floor((new Date() - new Date(date)) / 1000);

            let interval = seconds / 31536000;
            if (interval > 1) return Math.floor(interval) + " years ago";
            interval = seconds / 2592000;
            if (interval > 1) return Math.floor(interval) + " months ago";
            interval = seconds / 86400;
            if (interval > 1) return Math.floor(interval) + " days ago";
            interval = seconds / 3600;
            if (interval > 1) return Math.floor(interval) + " hours ago";
            interval = seconds / 60;
            if (interval > 1) return Math.floor(interval) + " minutes ago";
            return Math.floor(seconds) + " seconds ago";
        }

        function deletePost(postId) {
            if (!confirm('Are you sure you want to delete this post?')) {
                return;
            }

            let posts = getPosts();
            const initialLength = posts.length;
            
            posts = posts.filter(p => p.id !== postId);
            
            if (posts.length < initialLength) {
                localStorage.setItem(getUserPostsKey(), JSON.stringify(posts));
                loadPosts(); 
                updateProfileStats();
                showNotification('Post deleted successfully!', 'green');
            } else {
                showNotification('Post not found!', 'red');
            }
        }

        function addComment(postId, text) {
            const user = getCurrentUser();
            const newComment = {
                author: user.name,
                text: text,
                timestamp: new Date().toISOString()
            };
            
            const posts = getPosts();
            const postIndex = posts.findIndex(p => p.id === postId);

            if (postIndex > -1) {
                const post = posts[postIndex];
                
                if (!post.comments) {
                    post.comments = [];
                }
                
                post.comments.push(newComment);
                
                localStorage.setItem(getUserPostsKey(), JSON.stringify(posts));
                
                loadPosts(); 
            }
        }

        function toggleLike(postId) {
            const posts = getPosts();
            const postIndex = posts.findIndex(p => p.id === postId);

            if (postIndex > -1) {
                const post = posts[postIndex];
                post.isLiked = !post.isLiked;
                post.likes += post.isLiked ? 1 : -1;
                
                localStorage.setItem(getUserPostsKey(), JSON.stringify(posts));
                
                loadPosts();
                updateProfileStats();
            }
        }

        function renderComment(comment) {
            return `
                <div class="flex space-x-2 text-sm text-gray-700 dark:text-gray-300">
                    <p class="font-semibold text-gray-800 dark:text-gray-200">${comment.author}</p>
                    <p>${comment.text}</p>
                </div>
            `;
        }

        function renderPost(post) {
            const user = getCurrentUser();
            const isAuthor = user?.email === post.authorEmail;
            
            const likeClass = post.isLiked ? 'text-red-500 dark:text-red-400' : 'text-gray-500 dark:text-gray-400';
            const likeIcon = post.isLiked ? 'fas' : 'far';
            const commentCount = post.comments ? post.comments.length : 0;
            
            const actionButtonsHTML = isAuthor ? `
                <div class="flex space-x-2 text-sm">
                    <button data-post-id="${post.id}" class="edit-post-btn text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors font-medium">
                        <i class="fas fa-edit mr-1"></i> Edit
                    </button>
                    <button data-post-id="${post.id}" class="delete-post-btn text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors font-medium">
                        <i class="fas fa-trash-alt mr-1"></i> Delete
                    </button>
                </div>
            ` : '';
            
            const commentsHTML = post.comments ? post.comments.map(renderComment).join('') : '';

            return `
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 transition-colors duration-300" data-post-id="${post.id}">
                    <div class="flex justify-between items-start mb-4">
                        <div class="flex items-center space-x-3">
                            <div class="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center flex-shrink-0">
                                <i class="fas fa-user text-indigo-600 dark:text-indigo-300"></i>
                            </div>
                            <div>
                                <p class="font-semibold text-gray-800 dark:text-white">${post.author}</p>
                                <p class="text-xs text-gray-500 dark:text-gray-400">${timeSince(post.timestamp)}</p>
                            </div>
                        </div>
                        ${actionButtonsHTML}
                    </div>
                    
                    <div class="mb-4">
                        <p class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">${post.text}</p>
                    </div>

                    ${post.image ? `
                        <div class="mb-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                            <img src="${post.image}" alt="Post Image" class="w-full h-auto object-cover max-h-96">
                        </div>
                    ` : ''}

                    <div class="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
                        <button 
                            onclick="toggleLike(${post.id})"
                            class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <i class="${likeIcon} fa-heart ${likeClass} text-xl"></i>
                            <span class="text-sm text-gray-700 dark:text-gray-300">${post.likes} Likes</span>
                        </button>
                        <button class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400">
                            <i class="fas fa-comment-alt text-xl"></i>
                            <span class="text-sm">${commentCount} Comments</span>
                        </button>
                    </div>
                    
                    <div class="comments-section mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div class="comments-list space-y-3">
                            ${commentsHTML}
                        </div>

                        <form class="comment-form flex items-center space-x-2 mt-4" data-post-id="${post.id}">
                            <input 
                                type="text" 
                                class="comment-input w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors" 
                                placeholder="Write a comment..."
                                required
                            >
                            <button type="submit" class="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 transition-colors">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </form>
                    </div>
                </div>
            `;
        }

        function loadPosts() {
            const posts = getPosts();
            
            const filteredPosts = filterPostsBySearch(posts);
            const sortedPosts = sortPostsByOption(filteredPosts);
            
            postsContainer.innerHTML = '';
            
            if (sortedPosts.length === 0) {
                // ... (Empty state logic remains the same)
                const emptyStateText = posts.length === 0 
                    ? 'No posts yet' 
                    : 'No posts found matching your search/filter.';
                const subText = posts.length === 0 
                    ? 'Be the first to share something with your friends!'
                    : 'Try a different search query or filter.';

                postsContainer.innerHTML = `
                    <div class="text-center py-16 text-gray-500 dark:text-gray-400">
                        <i class="fas fa-feather-alt text-6xl mb-4 opacity-50"></i>
                        <p class="text-xl mb-2">${emptyStateText}</p>
                        <p class="text-gray-600 dark:text-gray-500 mb-6">${subText}</p>
                        ${posts.length === 0 ? `
                            <button 
                                id="emptyStateCreateBtn"
                                class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                            >
                                Create Your First Post
                            </button>
                        ` : ''}
                    </div>
                `;
                
                // Re-attach event listener if the button exists in the new HTML
                const emptyStateCreateBtn = document.getElementById('emptyStateCreateBtn');
                if (emptyStateCreateBtn) {
                    emptyStateCreateBtn.addEventListener('click', openCreateModal);
                }
                return;
            }

            sortedPosts.forEach(post => {
                postsContainer.innerHTML += renderPost(post);
            });

            
            postsContainer.querySelectorAll('.delete-post-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const postId = parseInt(this.dataset.postId);
                    deletePost(postId);
                });
            });

            postsContainer.querySelectorAll('.edit-post-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const postId = parseInt(this.dataset.postId);
                    alert(`Edit feature not implemented yet. Post ID: ${postId}`);
                });
            });

            postsContainer.querySelectorAll('.comment-form').forEach(form => {
                form.addEventListener('submit', function(e) {
                    e.preventDefault();
                    
                    const postId = parseInt(this.dataset.postId);
                    const commentInput = this.querySelector('.comment-input');
                    const commentText = commentInput.value.trim();
                    
                    if (commentText) {
                        addComment(postId, commentText);
                        // loadPosts() calls refresh the view, so we just clear the input
                        commentInput.value = ''; 
                    }
                });
            });
        }

        function toggleTheme() {
            const isDarkMode = document.documentElement.classList.toggle('dark');
            
            if (isDarkMode) {
                localStorage.setItem('darkMode', 'true');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            } else {
                localStorage.setItem('darkMode', 'false');
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            }
        }

        function logout() {
            localStorage.removeItem('isLoggedIn');
            window.location.href = 'login.html';
        }