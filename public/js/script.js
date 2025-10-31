document.addEventListener("DOMContentLoaded", () => {
  const app = {
    elements: {
      body: document.body,
      mainContent: document.querySelector(".main-content"),
      sidebarLeft: document.querySelector(".sidebar-left"),
      sidebarRight: document.querySelector(".sidebar-right"),
      mobileOverlay: document.querySelector(".mobile-overlay"),
    },

    // Authentication state management
    auth: {
      currentUser: null,

      init() {
        this.loadSession();
      },

      loadSession() {
        // Check both localStorage (persistent) and sessionStorage (temporary)
        const userJson =
          localStorage.getItem("captea_user") ||
          sessionStorage.getItem("captea_user");
        if (userJson) {
          try {
            this.currentUser = JSON.parse(userJson);
          } catch (e) {
            console.error("Error loading session:", e);
            localStorage.removeItem("captea_user");
            sessionStorage.removeItem("captea_user");
          }
        }
      },

      isAuthenticated() {
        return this.currentUser !== null;
      },

      login(username, password, remember = false) {
        // Prototype implementation - validates format and stores locally
        // In production, this would call a backend API

        // Input validation
        if (!username || !password) {
          throw new Error("Username and password are required");
        }

        // Sanitize username (prevent XSS)
        const sanitizedUsername = this.sanitizeInput(username);

        // Mock authentication - accept any non-empty credentials for prototype
        const user = {
          id: Date.now(),
          username: sanitizedUsername,
          email: sanitizedUsername.includes("@")
            ? sanitizedUsername
            : `${sanitizedUsername}@usiu.ac.ke`,
          fullname: sanitizedUsername,
          avatar: sanitizedUsername.substring(0, 2).toUpperCase(),
          loginTime: new Date().toISOString(),
        };

        this.currentUser = user;

        if (remember) {
          localStorage.setItem("captea_user", JSON.stringify(user));
        } else {
          sessionStorage.setItem("captea_user", JSON.stringify(user));
        }

        return user;
      },

      register(formData) {
        // Prototype implementation - validates and stores locally
        // In production, this would call a backend API

        // Input validation
        if (
          !formData.username ||
          !formData.email ||
          !formData.password ||
          !formData.fullname
        ) {
          throw new Error("All fields are required");
        }

        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match");
        }

        if (formData.password.length < 8) {
          throw new Error("Password must be at least 8 characters");
        }

        if (!formData.terms) {
          throw new Error("You must agree to the terms of service");
        }

        // Sanitize inputs
        const user = {
          id: Date.now(),
          username: this.sanitizeInput(formData.username),
          email: this.sanitizeInput(formData.email),
          fullname: this.sanitizeInput(formData.fullname),
          avatar: formData.fullname.substring(0, 2).toUpperCase(),
          registeredAt: new Date().toISOString(),
        };

        this.currentUser = user;
        localStorage.setItem("captea_user", JSON.stringify(user));

        return user;
      },

      logout() {
        this.currentUser = null;
        localStorage.removeItem("captea_user");
        sessionStorage.removeItem("captea_user");
      },

      sanitizeInput(input) {
        // Basic XSS prevention - remove HTML tags and encode special chars
        const div = document.createElement("div");
        div.textContent = input;
        return div.innerHTML.trim();
      },

      getCurrentUser() {
        return this.currentUser;
      },
    },

    init() {
      this.auth.init();
      this.applySavedTheme();
      this.loadSharedContent().then(() => {
        this.attachStaticEventListeners();
        this.handleInitialPageLoad();
        globalThis.addEventListener("popstate", (e) => {
          this.loadPage(e.state?.path || "/index.html", false);
        });
      });

      // Listen for logout event from sidebar
      document.addEventListener("captea:logout", () => {
        this.handleLogout();
      });
    },

    applySavedTheme() {
      const savedTheme = localStorage.getItem("theme") || "light-mode";
      this.elements.body.className = savedTheme;
    },

    async loadSharedContent() {
      try {
        const [leftHtml, rightHtml] = await Promise.all([
          fetch("html/sidebar-left.html").then((res) => res.text()),
          fetch("html/sidebar-right.html").then((res) => res.text()),
        ]);
        this.elements.sidebarLeft.innerHTML = leftHtml;
        this.elements.sidebarRight.innerHTML = rightHtml;

        // Populate navigation after sidebar is loaded (inline scripts don't execute via innerHTML)
        this.populateNavigation();
      } catch (error) {
        console.error("Error loading shared content:", error);
      }
    },

    populateNavigation() {
      const mainNav = document.getElementById("mainNav");
      const authActionBtn = document.getElementById("authAction");
      const authActionText = document.getElementById("authActionText");

      if (!mainNav) return;

      // Check authentication status
      const userJson =
        localStorage.getItem("captea_user") ||
        sessionStorage.getItem("captea_user");
      const isAuthenticated = !!userJson;

      // Define navigation items
      const authenticatedNavItems = [
        {
          href: "index.html",
          icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
          label: "Home",
        },
        {
          href: "chat.html",
          icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
          label: "Chat",
          badge: 3, // Unread messages count
        },
        {
          href: "activity.html",
          icon: "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0",
          label: "Activity",
          badge: 12, // Unread notifications count
        },
        {
          href: "explore.html",
          icon: "M11 11m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M21 21l-4.35-4.35",
          label: "Explore",
        },
        {
          href: "profile.html",
          icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
          label: "Profile",
        },
      ];

      const guestNavItems = [
        {
          href: "explore.html",
          icon: "M11 11m-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M21 21l-4.35-4.35",
          label: "Explore",
        },
        {
          href: "login.html",
          icon: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3",
          label: "Login",
        },
        {
          href: "register.html",
          icon: "M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8.5 3a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M20 8v6M23 11h-6",
          label: "Register",
        },
      ];

      const navItems = isAuthenticated ? authenticatedNavItems : guestNavItems;

      // Clear existing navigation
      mainNav.innerHTML = "";

      // Populate navigation
      for (const item of navItems) {
        const link = document.createElement("a");
        link.href = item.href;
        link.className = "nav-item";

        // Add badge HTML if badge count exists
        const badgeHTML = item.badge
          ? `<span class="nav-notification-badge">${item.badge}</span>`
          : "";

        link.innerHTML = `
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="${item.icon}"></path>
          </svg>
          <span>${item.label}</span>
          ${badgeHTML}
        `;
        mainNav.appendChild(link);
      }

      // Setup auth action button
      if (authActionBtn && authActionText) {
        authActionBtn.style.display = "flex";

        if (isAuthenticated) {
          authActionText.textContent = "Logout";
          authActionBtn.onclick = (e) => {
            e.preventDefault();
            this.handleLogout();
          };
        } else {
          authActionText.textContent = "Login";
          authActionBtn.onclick = (e) => {
            e.preventDefault();
            this.loadPage("login.html");
          };
        }
      }
    },

    handleInitialPageLoad() {
      const initialPath =
        globalThis.location.pathname === "/" ||
        globalThis.location.pathname === "/captea-dashboard/"
          ? "/index.html"
          : globalThis.location.pathname;
      this.loadPage(initialPath, false);
    },

    async loadPage(path, pushState = true) {
      const contentPath = "html/" + path.replace(".html", "-content.html");
      try {
        const response = await fetch(contentPath);
        if (!response.ok) throw new Error("Page not found");

        const html = await response.text();
        this.elements.mainContent.innerHTML = html;
        this.elements.mainContent.classList.add("page-transition");

        const pageTitle = path.split("/").pop().replace(".html", "");
        const pageName =
          pageTitle.charAt(0).toUpperCase() + pageTitle.slice(1) || "Dashboard";
        document.title = `CAPTEA - ${pageName}`;

        if (pushState) {
          history.pushState({ path }, "", path);
        }
        this.updateActiveNav(path);
        this.attachDynamicEventListeners();
        this.animateContentIn();
        this.announce(`Navigated to ${pageName} page`);
      } catch (error) {
        console.error("Error loading page:", error);
        this.elements.mainContent.innerHTML = `<p class="error">Sorry, the page could not be loaded.</p>`;
      }
    },

    attachStaticEventListeners() {
      // Theme Toggle
      this.elements.sidebarLeft.addEventListener("click", (e) => {
        if (e.target.closest("#themeToggle")) {
          this.elements.body.classList.toggle("dark-mode");
          this.elements.body.classList.toggle("light-mode");
          localStorage.setItem("theme", this.elements.body.className);
        }
      });

      // Navigation
      this.elements.sidebarLeft.addEventListener("click", (e) => {
        const navItem = e.target.closest(".nav-item");
        if (navItem) {
          e.preventDefault();
          const path = navItem.getAttribute("href");
          if (path) {
            this.loadPage(path);
            if (globalThis.innerWidth <= 968) {
              this.elements.sidebarLeft.classList.remove("active");
              this.elements.mobileOverlay.classList.remove("active");
            }
          }
        }
      });

      // Mobile Overlay
      this.elements.mobileOverlay.addEventListener("click", () => {
        this.elements.sidebarLeft.classList.remove("active");
        this.elements.mobileOverlay.classList.remove("active");
      });
    },

    attachDynamicEventListeners() {
      // Mobile Menu
      const mobileMenuBtn = document.getElementById("mobileMenuBtn");
      if (mobileMenuBtn) {
        mobileMenuBtn.onclick = () => {
          this.elements.sidebarLeft.classList.toggle("active");
          this.elements.mobileOverlay.classList.toggle("active");
        };
      }

      // Authentication Forms
      const loginForm = document.getElementById("loginForm");
      if (loginForm) {
        loginForm.onsubmit = (e) => {
          e.preventDefault();
          this.handleLogin(e.target);
        };
      }

      const registerForm = document.getElementById("registerForm");
      if (registerForm) {
        registerForm.onsubmit = (e) => {
          e.preventDefault();
          this.handleRegister(e.target);
        };
      }

      // Post Composer
      const postBtn = document.querySelector(".post-btn");
      const postInput = document.querySelector(".post-input");
      if (postBtn && postInput) {
        postBtn.onclick = () => {
          if (postInput.value.trim()) {
            this.createNewPost(postInput.value.trim());
            postInput.value = "";

            // Close unified composer after posting
            const unifiedComposer = document.getElementById("unifiedComposer");
            const composerOverlay = document.getElementById("composerOverlay");
            const createPostBtn = document.getElementById("createPostBtn");
            if (unifiedComposer && composerOverlay && createPostBtn) {
              unifiedComposer.classList.remove("expanded");
              composerOverlay.classList.remove("active");
              createPostBtn.classList.remove("active");
            }
          }
        };
        postInput.onkeydown = (e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            postBtn.click();
          }
        };
      }

      // File Upload Handlers
      const photoUpload = document.getElementById("photo-upload");
      const videoUpload = document.getElementById("video-upload");

      if (photoUpload) {
        photoUpload.onchange = (e) => {
          const file = e.target.files[0];
          if (file) {
            console.log("Photo selected:", file.name, file.type, file.size);
            this.handleFileUpload(file, "photo");
            // Reset input so same file can be selected again
            e.target.value = "";
          }
        };
      }

      if (videoUpload) {
        videoUpload.onchange = (e) => {
          const file = e.target.files[0];
          if (file) {
            console.log("Video selected:", file.name, file.type, file.size);
            this.handleFileUpload(file, "video");
            // Reset input so same file can be selected again
            e.target.value = "";
          }
        };
      }

      // Post Actions
      this.elements.mainContent.addEventListener("click", (e) => {
        const likeBtn = e.target.closest(".post-action-btn");
        if (likeBtn && likeBtn.textContent.includes("Like")) {
          likeBtn.classList.toggle("liked");
        }
      });

      // Unified Composer Toggle
      const createPostBtn = document.getElementById("createPostBtn");
      const unifiedComposer = document.getElementById("unifiedComposer");
      const composerOverlay = document.getElementById("composerOverlay");
      const composerContent = document.getElementById("composerContent");

      const openComposer = () => {
        if (unifiedComposer && composerOverlay && createPostBtn) {
          unifiedComposer.classList.add("expanded");
          composerOverlay.classList.add("active");
          createPostBtn.classList.add("active");

          // Focus on textarea when opening
          setTimeout(() => {
            const postInput = document.getElementById("postInput");
            if (postInput) postInput.focus();
          }, 300);
        }
      };

      const closeComposer = () => {
        if (unifiedComposer && composerOverlay && createPostBtn) {
          unifiedComposer.classList.remove("expanded");
          composerOverlay.classList.remove("active");
          createPostBtn.classList.remove("active");
        }
      };

      // Create post button click
      if (createPostBtn) {
        createPostBtn.onclick = () => {
          if (
            unifiedComposer &&
            unifiedComposer.classList.contains("expanded")
          ) {
            closeComposer();
          } else {
            openComposer();
          }
        };
      }

      // Close composer when clicking overlay
      if (composerOverlay) {
        composerOverlay.onclick = () => {
          closeComposer();
        };
      }

      // Prevent clicks inside composer from closing it
      if (composerContent) {
        composerContent.onclick = (e) => {
          e.stopPropagation();
        };
      }

      // Feed Filter Navigation
      const filterNavItems = document.querySelectorAll(".filter-nav-item");
      if (filterNavItems.length) {
        filterNavItems.forEach((item) => {
          item.onclick = () => {
            // Remove active class from all items
            filterNavItems.forEach((i) => i.classList.remove("active"));
            // Add active class to clicked item
            item.classList.add("active");

            // Get filter type
            const filter = item.getAttribute("data-filter");
            console.log("Filter selected:", filter);

            // TODO: Filter posts based on selection
            // This will be implemented when backend is connected
          };
        });
      }

      // Initialize all sidebar interactions
      this.initSidebarInteractions();

      // Chat Functionality
      this.initChatFunctionality();
    },

    // Initialize All Sidebar Interactions
    initSidebarInteractions() {
      // Feed Filter Navigation (Home Page)
      const feedFilterItems = document.querySelectorAll(".feed-filter-item");
      if (feedFilterItems.length) {
        feedFilterItems.forEach((item) => {
          item.onclick = () => {
            feedFilterItems.forEach((i) => i.classList.remove("active"));
            item.classList.add("active");
            console.log("Feed filter selected:", item.dataset.filter);
            // TODO: Filter feed posts based on selection
          };
        });
      }

      // Activity Filter Navigation (Activity Page)
      const activityFilterItems = document.querySelectorAll(
        ".activity-filter-item"
      );
      if (activityFilterItems.length) {
        activityFilterItems.forEach((item) => {
          item.onclick = () => {
            activityFilterItems.forEach((i) => i.classList.remove("active"));
            item.classList.add("active");
            console.log("Activity filter selected:", item.dataset.tab);
            // TODO: Filter activity feed based on selection
          };
        });
      }

      // Explore Category Navigation (Explore Page)
      const exploreCategoryItems = document.querySelectorAll(
        ".explore-category-item"
      );
      if (exploreCategoryItems.length) {
        exploreCategoryItems.forEach((item) => {
          item.onclick = () => {
            exploreCategoryItems.forEach((i) => i.classList.remove("active"));
            item.classList.add("active");
            console.log("Explore category selected:", item.dataset.category);
            // TODO: Filter explore content based on category
          };
        });
      }

      // Profile Navigation (Profile Page)
      const profileNavItems = document.querySelectorAll(".profile-nav-item");
      if (profileNavItems.length) {
        profileNavItems.forEach((item) => {
          item.onclick = () => {
            const sectionId = item.dataset.section;

            // Update active state
            profileNavItems.forEach((i) => i.classList.remove("active"));
            item.classList.add("active");

            // Show corresponding section
            const sections = document.querySelectorAll(".profile-section");
            sections.forEach((section) => {
              section.classList.remove("active");
            });

            const targetSection = document.getElementById(
              `profile-section-${sectionId}`
            );
            if (targetSection) {
              targetSection.classList.add("active");
            }

            console.log("Profile section selected:", sectionId);
          };
        });
      }

      // Profile Filter Buttons (within sections)
      const profileFilterBtns = document.querySelectorAll(
        ".profile-filter-btn"
      );
      if (profileFilterBtns.length) {
        profileFilterBtns.forEach((btn) => {
          btn.onclick = () => {
            const parent = btn.parentElement;
            const siblings = parent.querySelectorAll(".profile-filter-btn");
            siblings.forEach((s) => s.classList.remove("active"));
            btn.classList.add("active");
            console.log("Profile filter selected:", btn.textContent);
          };
        });
      }

      // Profile Tabs (legacy support)
      const profileTabs = document.querySelectorAll(".profile-tabs .tab-item");
      if (profileTabs.length) {
        profileTabs.forEach((tab) => {
          tab.onclick = () => {
            profileTabs.forEach((t) => t.classList.remove("active"));
            tab.classList.add("active");
            console.log("Profile tab selected:", tab.dataset.tab);
          };
        });
      }
    },

    // Initialize Chat Page Functionality
    initChatFunctionality() {
      const chatItems = document.querySelectorAll(".chat-item");
      const chatMessages = document.getElementById("chatMessages");
      const chatInput = document.getElementById("chatInput");
      const sendBtn = document.getElementById("sendMessageBtn");

      if (!chatItems.length) return;

      // Sample chat data for different conversations
      const chatData = {
        "john-doe": {
          name: "John Doe",
          avatar: "JD",
          status: "Online",
          messages: [
            {
              type: "received",
              text: "Hey! Did you see the latest announcement about the hackathon?",
              time: "10:30 AM",
            },
            {
              type: "received",
              text: "I think we should totally participate. The prizes are amazing! 🏆",
              time: "10:30 AM",
            },
            {
              type: "sent",
              text: "Absolutely! I was just reading about it. The v2.0 update looks massive.",
              time: "10:31 AM",
            },
            {
              type: "sent",
              text: "When's the deadline for registration?",
              time: "10:31 AM",
            },
            {
              type: "received",
              text: "Next Friday! We should start brainstorming ideas. Got any cool concepts in mind?",
              time: "10:32 AM",
            },
            {
              type: "sent",
              text: "Yeah! I was thinking about a campus events aggregator with AI recommendations 🤖",
              time: "10:33 AM",
            },
          ],
        },
        "study-group": {
          name: "Study Group",
          avatar: "SG",
          status: "5 members online",
          messages: [
            {
              type: "received",
              text: "Hey everyone! Who's ready for tomorrow's exam?",
              time: "Yesterday",
              sender: "Emily",
            },
            {
              type: "received",
              text: "I'm a bit stuck on question 3 from the practice set",
              time: "Yesterday",
              sender: "Emily",
            },
            {
              type: "sent",
              text: "Which chapter is that from?",
              time: "Yesterday",
            },
            {
              type: "received",
              text: "Chapter 5 - Data Structures",
              time: "Yesterday",
              sender: "Michael",
            },
            {
              type: "sent",
              text: "Oh that one! Let me share my notes",
              time: "Yesterday",
            },
          ],
        },
        sarah: {
          name: "Sarah Williams",
          avatar: "SW",
          status: "Online",
          messages: [
            {
              type: "received",
              text: "Hey! Do you have the notes from today's lecture?",
              time: "Yesterday",
            },
            {
              type: "sent",
              text: "Yes! Let me send them over",
              time: "Yesterday",
            },
            {
              type: "sent",
              text: "[Shared: CS101-Lecture-Notes.pdf]",
              time: "Yesterday",
            },
            {
              type: "received",
              text: "Thanks for the notes! Super helpful 📚",
              time: "Yesterday",
            },
            {
              type: "sent",
              text: "No problem! Let me know if you need anything else",
              time: "Yesterday",
            },
          ],
        },
        "project-team": {
          name: "Project Team",
          avatar: "PT",
          status: "3 members online",
          messages: [
            {
              type: "received",
              text: "Don't forget about our meeting tomorrow!",
              time: "Yesterday",
              sender: "Alex",
            },
            {
              type: "sent",
              text: "What time again?",
              time: "Yesterday",
            },
            {
              type: "received",
              text: "Meeting at 3 PM tomorrow",
              time: "Yesterday",
              sender: "Alex",
            },
            {
              type: "sent",
              text: "Perfect! I'll be there",
              time: "Yesterday",
            },
          ],
        },
        michael: {
          name: "Michael Chen",
          avatar: "MC",
          status: "Last seen 2 hours ago",
          messages: [
            {
              type: "received",
              text: "Are you coming to the campus event this weekend?",
              time: "2 days ago",
            },
            {
              type: "sent",
              text: "Definitely! Wouldn't miss it",
              time: "2 days ago",
            },
            {
              type: "received",
              text: "See you at the event! 🎉",
              time: "2 days ago",
            },
            {
              type: "sent",
              text: "See you there! 👋",
              time: "2 days ago",
            },
          ],
        },
      };

      // Handle conversation click
      for (const item of chatItems) {
        item.addEventListener("click", () => {
          const chatId = item.dataset.chat;
          const data = chatData[chatId];

          if (!data) return;

          // Update active state
          for (const ci of chatItems) {
            ci.classList.remove("active");
          }
          item.classList.add("active");

          // Remove unread badge
          const badge = item.querySelector(".unread-badge");
          if (badge) badge.style.display = "none";

          // Update chat header
          const headerName = document.querySelector(".chat-main-user-info h3");
          const headerStatus = document.querySelector(".chat-main-user-info p");
          const headerAvatar = document.querySelector(
            ".chat-main-user .user-avatar"
          );

          if (headerName) headerName.textContent = data.name;
          if (headerStatus) headerStatus.textContent = data.status;
          if (headerAvatar) headerAvatar.textContent = data.avatar;

          // Load messages
          this.loadChatMessages(data.messages, data.avatar);

          // Scroll to bottom
          if (chatMessages) {
            setTimeout(() => {
              chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 100);
          }

          this.announce(`Opened chat with ${data.name}`);
        });
      }

      // Send message functionality
      const sendMessage = () => {
        if (!chatInput || !chatInput.value.trim()) return;

        const messageText = chatInput.value.trim();
        const now = new Date();
        const timeString = now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });

        // Create new message element
        const messageDiv = document.createElement("div");
        messageDiv.className = "message sent";
        messageDiv.innerHTML = `
          <div class="message-content">
            <div class="message-bubble">
              <p>${messageText}</p>
            </div>
            <span class="message-time">${timeString}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
          </div>
        `;

        if (chatMessages) {
          chatMessages.appendChild(messageDiv);
          chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        chatInput.value = "";
        this.announce("Message sent");
      };

      if (sendBtn) {
        sendBtn.addEventListener("click", sendMessage);
      }

      if (chatInput) {
        chatInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
          }
        });
      }
    },

    // Load chat messages
    loadChatMessages(messages, avatar) {
      const chatMessages = document.getElementById("chatMessages");
      if (!chatMessages) return;

      chatMessages.innerHTML = `
        <div class="message-date-divider">
          <span>Today</span>
        </div>
      `;

      for (const msg of messages) {
        const messageDiv = document.createElement("div");
        messageDiv.className = `message ${msg.type}`;

        if (msg.type === "received") {
          messageDiv.innerHTML = `
            <div class="message-avatar">
              <div class="user-avatar">${avatar}</div>
            </div>
            <div class="message-content">
              <div class="message-bubble">
                ${
                  msg.sender
                    ? `<strong class="message-sender">${msg.sender}</strong>`
                    : ""
                }
                <p>${msg.text}</p>
              </div>
              <span class="message-time">${msg.time}</span>
            </div>
          `;
        } else {
          const checkMark =
            msg.time === "Just now"
              ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>`
              : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                  <polyline points="20 6 9 17 4 12" style="transform: translateX(3px);"></polyline>
                </svg>`;

          messageDiv.innerHTML = `
            <div class="message-content">
              <div class="message-bubble">
                <p>${msg.text}</p>
              </div>
              <span class="message-time">${msg.time} ${checkMark}</span>
            </div>
          `;
        }

        chatMessages.appendChild(messageDiv);
      }
    },

    updateActiveNav(path) {
      const navItems = this.elements.sidebarLeft.querySelectorAll(".nav-item");
      navItems.forEach((item) => {
        item.classList.toggle("active", item.getAttribute("href") === path);
      });
    },

    createNewPost(content) {
      const feed = document.querySelector(".feed");
      if (!feed) return;

      const post = document.createElement("article");
      post.className = "post";
      post.innerHTML = `
        <div class="post-header">
            <div class="user-avatar">CP</div>
            <div class="post-meta">
                <h3>You</h3>
                <p class="post-time">Just now</p>
            </div>
        </div>
        <div class="post-content"><p>${content}</p></div>
        <div class="post-stats">
            <span>0 likes</span><span>0 comments</span>
        </div>
        <div class="post-actions">
            <button class="post-action-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              Like
            </button>
            <button class="post-action-btn">Comment</button>
        </div>
    `;
      feed.prepend(post);
      this.animateContentIn();
    },

    animateContentIn() {
      const elements = this.elements.mainContent.querySelectorAll(
        ".post, .explore-card, .subscription-card, .activity-item, .chat-item, .profile-header"
      );
      elements.forEach((el, index) => {
        el.style.animation = `fadeIn 0.5s ease-out ${index * 0.1}s forwards`;
      });
    },

    handleFileUpload(file, type) {
      // Create a preview of the uploaded file
      const reader = new FileReader();

      reader.onload = (e) => {
        const postInput = document.querySelector(".post-input");
        const content = postInput.value.trim() || `Shared a ${type}`;

        // Create post with media preview
        const feed = document.querySelector(".feed");
        if (!feed) return;

        const post = document.createElement("article");
        post.className = "post";

        const mediaPreview =
          type === "photo"
            ? `<img src="${e.target.result}" alt="Uploaded ${type}" class="post-image" />`
            : `<video src="${e.target.result}" controls class="post-image"></video>`;

        post.innerHTML = `
          <div class="post-header">
              <div class="user-avatar">CP</div>
              <div class="post-meta">
                  <h3>You</h3>
                  <p class="post-time">Just now</p>
              </div>
          </div>
          <div class="post-content">
              <p>${content}</p>
              ${mediaPreview}
          </div>
          <div class="post-stats">
              <span>0 likes</span><span>0 comments</span>
          </div>
          <div class="post-actions">
              <button class="post-action-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                Like
              </button>
              <button class="post-action-btn">Comment</button>
          </div>
        `;
        feed.prepend(post);

        // Clear input and animate
        if (postInput) postInput.value = "";
        this.animateContentIn();

        // Show success notification
        this.showNotification(
          `${
            type.charAt(0).toUpperCase() + type.slice(1)
          } uploaded successfully!`
        );
      };

      reader.readAsDataURL(file);
    },

    showNotification(message) {
      const notification = document.createElement("div");
      notification.className = "notification";
      notification.textContent = message;
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent-primary);
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
      `;
      document.body.appendChild(notification);

      setTimeout(() => {
        notification.style.animation = "slideOut 0.3s ease-out";
        setTimeout(() => notification.remove(), 300);
      }, 3000);
    },

    handleLogin(form) {
      try {
        const formData = new FormData(form);
        const email = formData.get("email");
        const password = formData.get("password");
        const remember = formData.get("remember") === "on";

        const user = this.auth.login(email, password, remember);

        this.showNotification(`Welcome back, ${user.username}!`);
        this.updateNavForAuthState();

        // Redirect to home feed
        setTimeout(() => {
          this.loadPage("index.html");
        }, 500);
      } catch (error) {
        this.showNotification(
          error.message || "Login failed. Please try again."
        );
        console.error("Login error:", error);
      }
    },

    handleRegister(form) {
      try {
        const formData = new FormData(form);
        const data = {
          fullname: formData.get("fullname"),
          username: formData.get("username"),
          email: formData.get("email"),
          password: formData.get("password"),
          confirmPassword: formData.get("confirmPassword"),
          terms: formData.get("terms") === "on",
        };

        const user = this.auth.register(data);

        this.showNotification(`Welcome to CAPTEA, ${user.fullname}!`);
        this.updateNavForAuthState();

        // Redirect to home feed
        setTimeout(() => {
          this.loadPage("index.html");
        }, 500);
      } catch (error) {
        this.showNotification(
          error.message || "Registration failed. Please try again."
        );
        console.error("Registration error:", error);
      }
    },

    handleLogout() {
      this.auth.logout();
      this.showNotification("You have been logged out successfully.");
      this.updateNavForAuthState();

      // Redirect to login page
      setTimeout(() => {
        this.loadPage("login.html");
      }, 500);
    },

    updateNavForAuthState() {
      // Reload sidebar to reflect auth state
      this.loadSharedContent().then(() => {
        this.attachStaticEventListeners();
      });
    },

    // ============================================
    // PHASE 2: Toast Notification System
    // ============================================
    toast: {
      container: null,

      init() {
        if (!this.container) {
          this.container = document.createElement("div");
          this.container.className = "toast-container";
          document.body.appendChild(this.container);
        }
      },

      show(message, type = "info", title = null, duration = 4000) {
        this.init();

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;

        const icons = {
          success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
          error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
          warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
          info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
        };

        toast.innerHTML = `
          <div class="toast-icon">${icons[type]}</div>
          <div class="toast-content">
            ${title ? `<div class="toast-title">${title}</div>` : ""}
            <div class="toast-message">${message}</div>
          </div>
          <button class="toast-close" aria-label="Close notification">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        `;

        this.container.appendChild(toast);

        const closeBtn = toast.querySelector(".toast-close");
        closeBtn.onclick = () => this.hide(toast);

        if (duration > 0) {
          setTimeout(() => this.hide(toast), duration);
        }

        return toast;
      },

      hide(toast) {
        toast.classList.add("toast-exit");
        setTimeout(() => {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 300);
      },

      success(message, title = "Success") {
        return this.show(message, "success", title);
      },

      error(message, title = "Error") {
        return this.show(message, "error", title);
      },

      warning(message, title = "Warning") {
        return this.show(message, "warning", title);
      },

      info(message, title = null) {
        return this.show(message, "info", title);
      },
    },

    // ============================================
    // PHASE 2: Password Strength Checker
    // ============================================
    initPasswordStrength() {
      const passwordInput = document.getElementById("register-password");
      const strengthFill = document.getElementById("passwordStrengthFill");
      const strengthText = document.getElementById("passwordStrengthText");

      if (!passwordInput || !strengthFill || !strengthText) return;

      passwordInput.addEventListener("input", () => {
        const password = passwordInput.value;
        const strength = this.calculatePasswordStrength(password);

        strengthFill.className = `password-strength-fill ${strength.level}`;
        strengthText.className = `password-strength-text ${strength.level}`;
        strengthText.textContent = strength.text;
      });
    },

    calculatePasswordStrength(password) {
      if (!password) {
        return { level: "", text: "Enter a password" };
      }

      let score = 0;

      // Length check
      if (password.length >= 8) score += 1;
      if (password.length >= 12) score += 1;

      // Character variety checks
      if (/[a-z]/.test(password)) score += 1;
      if (/[A-Z]/.test(password)) score += 1;
      if (/[0-9]/.test(password)) score += 1;
      if (/[^a-zA-Z0-9]/.test(password)) score += 1;

      if (score <= 2) {
        return { level: "weak", text: "Weak password" };
      } else if (score <= 4) {
        return { level: "medium", text: "Medium strength" };
      } else {
        return { level: "strong", text: "Strong password" };
      }
    },

    // ============================================
    // PHASE 2: Enhanced Post Composer
    // ============================================
    initPostComposer() {
      const postInput = document.getElementById("postInput");
      const characterCounter = document.getElementById("characterCounter");
      const photoUpload = document.getElementById("photo-upload");
      const imagePreviewContainer = document.getElementById(
        "imagePreviewContainer"
      );
      const imagePreview = document.getElementById("imagePreview");
      const removeImageBtn = document.getElementById("removeImageBtn");
      const postButton = document.getElementById("postButton");
      const draftIndicator = document.getElementById("draftIndicator");
      const draftIndicatorText = document.getElementById("draftIndicatorText");

      if (!postInput) return;

      let currentImage = null;
      let draftTimeout = null;

      // Auto-resize textarea
      postInput.addEventListener("input", () => {
        postInput.style.height = "auto";
        postInput.style.height = postInput.scrollHeight + "px";

        // Update character counter
        const length = postInput.value.length;
        characterCounter.textContent = `${length}/280`;

        if (length > 260) {
          characterCounter.classList.add("warning");
          characterCounter.classList.remove("error");
        } else {
          characterCounter.classList.remove("warning", "error");
        }

        if (length > 280) {
          characterCounter.classList.add("error");
        }

        // Auto-save draft
        clearTimeout(draftTimeout);
        if (length > 0) {
          draftIndicator.style.display = "flex";
          draftIndicator.classList.add("saving");
          draftIndicatorText.textContent = "Saving draft...";

          draftTimeout = setTimeout(() => {
            localStorage.setItem("post_draft", postInput.value);
            draftIndicator.classList.remove("saving");
            draftIndicator.classList.add("saved");
            draftIndicatorText.textContent = "Draft saved";

            setTimeout(() => {
              draftIndicator.style.display = "none";
              draftIndicator.classList.remove("saved");
            }, 2000);
          }, 1000);
        } else {
          draftIndicator.style.display = "none";
          localStorage.removeItem("post_draft");
        }
      });

      // Load draft on page load
      const savedDraft = localStorage.getItem("post_draft");
      if (savedDraft) {
        postInput.value = savedDraft;
        postInput.dispatchEvent(new Event("input"));
      }

      // Image upload handler
      photoUpload.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            currentImage = event.target.result;
            imagePreview.src = currentImage;
            imagePreviewContainer.style.display = "block";
            this.toast.info("Image added successfully");
          };
          reader.readAsDataURL(file);
        }
      });

      // Remove image handler
      removeImageBtn.addEventListener("click", () => {
        currentImage = null;
        imagePreview.src = "";
        imagePreviewContainer.style.display = "none";
        photoUpload.value = "";
        this.toast.info("Image removed");
      });

      // Post button handler
      postButton.addEventListener("click", () => {
        const content = postInput.value.trim();

        if (!content && !currentImage) {
          this.toast.warning("Please write something or add an image");
          return;
        }

        if (content.length > 280) {
          this.toast.error("Post is too long. Maximum 280 characters.");
          return;
        }

        // Create and add post
        this.createNewPost(content, currentImage);

        // Reset composer
        postInput.value = "";
        postInput.style.height = "auto";
        characterCounter.textContent = "0/280";
        characterCounter.classList.remove("warning", "error");
        currentImage = null;
        imagePreview.src = "";
        imagePreviewContainer.style.display = "none";
        photoUpload.value = "";
        localStorage.removeItem("post_draft");
        draftIndicator.style.display = "none";

        this.toast.success("Your post has been published!");
        this.confetti();
        this.announce("New post published successfully");
      });
    },

    createNewPost(content, image) {
      const feed = document.querySelector(".feed");
      if (!feed) return;

      const post = document.createElement("article");
      post.className = "post";

      const timestamp = "Just now";
      const userName = this.auth.currentUser
        ? this.auth.currentUser.username
        : "You";
      const userInitials = userName.substring(0, 2).toUpperCase();

      post.innerHTML = `
        <div class="post-header">
          <div class="user-avatar">${userInitials}</div>
          <div class="post-meta">
            <h3>${userName}</h3>
            <p class="post-time">${timestamp}</p>
          </div>
          <button class="more-btn">⋯</button>
        </div>
        <div class="post-content">
          <p>${content}</p>
          ${image ? `<img src="${image}" alt="Post" class="post-image" />` : ""}
        </div>
        <div class="post-stats">
          <span>0 likes</span>
          <span>0 comments</span>
          <span>0 shares</span>
        </div>
        <div class="post-actions">
          <button class="post-action-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Like
          </button>
          <button class="post-action-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Comment
          </button>
          <button class="post-action-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
            Share
          </button>
        </div>
      `;

      feed.insertBefore(post, feed.firstChild);
      this.animateContentIn();
    },

    // ============================================
    // PHASE 3: Micro-interactions & Animations
    // ============================================
    initPhase3Enhancements() {
      this.initKeyboardNavigation();
      this.initLazyLoading();
      this.initIntersectionObserver();
      this.initAccessibility();
      this.initPerformanceOptimizations();
    },

    // Keyboard Navigation Detection
    initKeyboardNavigation() {
      let isUsingKeyboard = false;

      document.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          isUsingKeyboard = true;
          document.body.classList.add("using-keyboard");
        }
      });

      document.addEventListener("mousedown", () => {
        isUsingKeyboard = false;
        document.body.classList.remove("using-keyboard");
      });
    },

    // Lazy Loading Images
    initLazyLoading() {
      const images = document.querySelectorAll('img[loading="lazy"]');

      if ("loading" in HTMLImageElement.prototype) {
        images.forEach((img) => {
          img.addEventListener("load", () => {
            img.classList.add("loaded");
          });
        });
      } else {
        // Fallback for browsers that don't support lazy loading
        const imageObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add("loaded");
                imageObserver.unobserve(img);
              }
            }
          },
          { rootMargin: "50px" }
        );

        images.forEach((img) => imageObserver.observe(img));
      }
    },

    // Intersection Observer for Animations
    initIntersectionObserver() {
      const animatedElements = document.querySelectorAll(
        ".stagger-fade-in, .card-interactive"
      );

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("animate-in");
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.1 }
      );

      animatedElements.forEach((el) => observer.observe(el));
    },

    // Accessibility Enhancements
    initAccessibility() {
      // Add enhanced skip to content link
      if (!document.querySelector(".skip-link")) {
        const skipLink = document.createElement("a");
        skipLink.href = "#main-content";
        skipLink.className = "skip-link";
        skipLink.setAttribute(
          "aria-label",
          "Skip to main content - Press Tab to focus"
        );

        skipLink.innerHTML = `
          <svg class="skip-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <polyline points="19 12 12 19 5 12"></polyline>
          </svg>
          <span>Skip to main content</span>
          <kbd class="skip-link-kbd">Tab</kbd>
        `;

        // Add smooth scroll behavior
        skipLink.addEventListener("click", (e) => {
          e.preventDefault();
          const mainContent = document.getElementById("main-content");
          if (mainContent) {
            mainContent.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
            // Set focus to main content for screen readers
            mainContent.setAttribute("tabindex", "-1");
            mainContent.focus();
            // Remove tabindex after focus to prevent tab trap
            setTimeout(() => {
              mainContent.removeAttribute("tabindex");
            }, 1000);
            this.announce("Navigated to main content");
          }
        });

        document.body.insertBefore(skipLink, document.body.firstChild);
      }

      // Add keyboard shortcut listener (Alt + M)
      document.addEventListener("keydown", (e) => {
        if (e.altKey && e.key.toLowerCase() === "m") {
          e.preventDefault();
          const skipLink = document.querySelector(".skip-link");
          if (skipLink) {
            skipLink.click();
          }
        }
      });

      // Add ARIA live region for announcements
      if (!document.querySelector(".sr-alert")) {
        const liveRegion = document.createElement("div");
        liveRegion.className = "sr-alert";
        liveRegion.setAttribute("role", "status");
        liveRegion.setAttribute("aria-live", "polite");
        liveRegion.setAttribute("aria-atomic", "true");
        liveRegion.id = "aria-announcer";
        document.body.appendChild(liveRegion);
      }

      // Announce page changes to screen readers
      const mainContent = document.querySelector(".main-content");
      if (mainContent) {
        mainContent.id = "main-content";
        mainContent.setAttribute("role", "main");
        mainContent.setAttribute("aria-label", "Main content area");
      }
    },

    // Announce to screen readers
    announce(message) {
      const announcer = document.getElementById("aria-announcer");
      if (announcer) {
        announcer.textContent = message;
        setTimeout(() => {
          announcer.textContent = "";
        }, 1000);
      }
    },

    // Performance Optimizations
    initPerformanceOptimizations() {
      // Debounce scroll events
      let scrollTimeout;
      globalThis.addEventListener(
        "scroll",
        () => {
          if (scrollTimeout) {
            globalThis.cancelAnimationFrame(scrollTimeout);
          }
          scrollTimeout = globalThis.requestAnimationFrame(() => {
            this.handleScroll();
          });
        },
        { passive: true }
      );

      // Debounce resize events
      let resizeTimeout;
      globalThis.addEventListener(
        "resize",
        () => {
          clearTimeout(resizeTimeout);
          resizeTimeout = setTimeout(() => {
            this.handleResize();
          }, 150);
        },
        { passive: true }
      );
    },

    handleScroll() {
      // Add scroll-based functionality here
      const scrollTop =
        globalThis.pageYOffset || document.documentElement.scrollTop;

      // Show/hide scroll-to-top button
      const scrollButton = document.getElementById("scrollToTop");
      if (scrollButton) {
        if (scrollTop > 300) {
          scrollButton.style.display = "flex";
        } else {
          scrollButton.style.display = "none";
        }
      }
    },

    handleResize() {
      // Add resize-based functionality here
      this.announce("Window resized");
    },

    // Initialize scroll to top button
    initScrollToTop() {
      const scrollButton = document.getElementById("scrollToTop");
      if (scrollButton) {
        scrollButton.addEventListener("click", () => {
          globalThis.scrollTo({
            top: 0,
            behavior: "smooth",
          });
          this.announce("Scrolled to top of page");
        });
      }
    },

    // Confetti Effect
    confetti(duration = 3000) {
      const colors = [
        "var(--accent-primary)",
        "var(--success)",
        "var(--info)",
        "var(--warning)",
      ];

      const confettiCount = 50;

      for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
          const confetti = document.createElement("div");
          confetti.className = "confetti";
          confetti.style.left = Math.random() * 100 + "vw";
          confetti.style.background =
            colors[Math.floor(Math.random() * colors.length)];
          confetti.style.animationDuration = 2 + Math.random() * 2 + "s";
          confetti.style.animationDelay = Math.random() * 0.5 + "s";

          document.body.appendChild(confetti);

          setTimeout(() => confetti.classList.add("active"), 10);

          setTimeout(() => {
            if (confetti.parentNode) {
              confetti.parentNode.removeChild(confetti);
            }
          }, 4000);
        }, Math.random() * 500);
      }
    },

    // Debounce Helper
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },

    // Throttle Helper
    throttle(func, limit) {
      let inThrottle;
      return function executedFunction(...args) {
        if (!inThrottle) {
          func.apply(this, args);
          inThrottle = true;
          setTimeout(() => (inThrottle = false), limit);
        }
      };
    },
  };

  app.init();
  // Initialize Phase 2 enhancements
  app.initPostComposer();
  app.initPasswordStrength();
  // Initialize Phase 3 enhancements
  app.initPhase3Enhancements();
  app.initScrollToTop();
});
