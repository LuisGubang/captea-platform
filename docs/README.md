# CAPTEA Dashboard

A modern, Substack-inspired dashboard interface with light/dark mode toggle, built with vanilla HTML, CSS, and JavaScript.

## Features

✨ **Core Features**

- 🌓 Light and Dark mode with smooth transitions
- 🟧 Orange accent color throughout the interface
- 📱 Fully responsive design (mobile, tablet, desktop)
- ⌨️ Keyboard shortcuts for better accessibility

🎨 **Layout Components**

- **Left Sidebar**: Navigation menu with Home, Subscriptions, Chat, Activity, Explore, and Profile
- **Main Feed**: Post composer and scrollable feed of posts
- **Right Sidebar**: Announcements, upcoming events, and trending posts

## Getting Started

### Installation

1. Clone or download this folder
2. Run `npm install` to install dependencies
3. Run `npm start` to start the server
4. Open your browser to `http://localhost:3000`

### File Structure

```
captea-dashboard/
├── node_modules/
├── index.html
├── subscriptions.html
├── chat.html
├── activity.html
├── explore.html
├── profile.html
├── styles.css
├── script.js
├── server.js
├── package.json
└── README.md
```

## Usage

### Theme Toggle

- Click the theme toggle button in the left sidebar
- Use keyboard shortcut: `Alt + T`
- Your preference is saved in localStorage

### Creating Posts

1. Click on the "What's on your mind?" input in the post composer
2. Type your message
3. Click "Post" button or press `Enter`
4. Your post will appear at the top of the feed

### Navigation

- Click any menu item in the left sidebar to navigate
- On mobile, use the hamburger menu to access navigation
- Active page is highlighted with orange accent

### Keyboard Shortcuts

- `Alt + T` - Toggle light/dark theme
- `Alt + M` - Toggle mobile menu (on mobile devices)
- `Esc` - Close mobile menu

## Responsive Breakpoints

- **Desktop**: Full layout with left sidebar, main content, and right sidebar
- **Tablet** (< 1200px): Left sidebar and main content only
- **Mobile** (< 968px): Collapsible left sidebar with hamburger menu

## Customization

### Colors

Edit CSS variables in `styles.css`:

```css
:root {
    --accent-primary: #FF8C42;    /* Orange accent */
    --accent-hover: #ff7420;      /* Hover state */
    --accent-light: #ffb380;      /* Light variant */
}
```

### Layout

Adjust sidebar widths:

```css
:root {
    --sidebar-width: 260px;
    --right-sidebar-width: 320px;
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Features in Detail

### Light/Dark Mode

- Smooth transition between themes
- Saves preference to localStorage
- Separate color schemes for optimal readability

### Post Composer

- Simple text input
- Photo and video buttons (UI only)
- Animated post creation
- Posts appear at top of feed

### Post Interactions

- Like, Comment, Share buttons
- Visual feedback on interaction
- Statistics display (likes, comments, shares)

### Right Sidebar Widgets

- **Announcements**: Important platform updates
- **Events**: Upcoming community events with dates
- **Trending**: Popular posts with engagement metrics

## Performance

- No external dependencies
- Minimal JavaScript for fast loading
- Optimized CSS with smooth transitions
- Lazy loading animations

## Future Enhancements

Potential additions:

- User authentication
- Real-time updates with WebSocket
- Image upload functionality
- Comment threads
- User profiles
- Search functionality
- Notifications system

## License

Free to use for personal and commercial projects.

## Credits

Designed and developed as a Substack-inspired dashboard prototype.

---

**Enjoy using CAPTEA Dashboard! 🎉**
