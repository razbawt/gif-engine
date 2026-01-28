# 🎬 Raz's AI GIF Engine

> Find any GIF instantly with AI-powered search using Tenor & Giphy APIs. Copy to clipboard with one click!

## ✨ Features

### 🆓 Free Tier (10 searches/day)
- Search GIFs across Tenor and Giphy APIs
- Smart search suggestions and categories
- One-click clipboard copying
- High-quality and safe search filters
- Mobile-responsive design

### 👑 Premium ($4.99/month)
- **Unlimited GIF searches**
- Priority API access (faster results)
- HD quality downloads
- Search history & favorites
- Custom collections
- Ad-free experience

## 🚀 Live Demo

Visit: [https://razbawt.github.io/gif-engine](https://razbawt.github.io/gif-engine)

## 🛠️ Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/razbawt/gif-engine.git
cd gif-engine
```

### 2. Get API Keys

#### Tenor API
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the Tenor API
4. Create credentials (API Key)

#### Giphy API
1. Visit [Giphy Developers](https://developers.giphy.com/)
2. Create a free account
3. Create a new app
4. Copy your API key

### 3. Configure API Keys
Edit `script.js` and replace the placeholder keys:

```javascript
this.apis = {
    tenor: {
        key: 'YOUR_TENOR_API_KEY_HERE',
        baseUrl: 'https://tenor.googleapis.com/v2/search'
    },
    giphy: {
        key: 'YOUR_GIPHY_API_KEY_HERE',  
        baseUrl: 'https://api.giphy.com/v1/gifs/search'
    }
};
```

### 4. Set Up Stripe (For Premium Features)
1. Create a [Stripe account](https://stripe.com/)
2. Get your publishable key from the dashboard
3. Create a subscription product with $4.99/month pricing
4. Update the Stripe configuration in `script.js`:

```javascript
this.stripe = Stripe('pk_live_your_stripe_publishable_key');
```

```javascript
lineItems: [{
    price: 'price_your_subscription_price_id',
    quantity: 1,
}],
```

### 5. Deploy to GitHub Pages
```bash
# Push to GitHub
git add .
git commit -m "Initial commit: Raz's AI GIF Engine"
git push origin main

# Enable GitHub Pages
# Go to repository Settings > Pages
# Set source to "Deploy from a branch"
# Select "main" branch and "/" (root) folder
```

## 📁 Project Structure

```
gif-engine/
├── index.html          # Main HTML structure
├── style.css           # Modern CSS styling
├── script.js           # Core functionality
├── README.md           # This file
└── assets/             # Images and icons (optional)
```

## 🎯 Core Features Explained

### Search Intelligence
- **Dual API Integration**: Combines Tenor and Giphy for maximum GIF coverage
- **Smart Filtering**: High-quality only, safe search, category filters
- **AI-Powered Results**: Shuffled and optimized result display

### User Experience
- **One-Click Copying**: Direct image-to-clipboard copying
- **Mobile Responsive**: Perfect on all devices
- **Progressive Loading**: Load more results seamlessly
- **Modern UI**: Glass-morphism design with smooth animations

### Monetization System
- **Usage Tracking**: Free users limited to 10 searches/day
- **Subscription Model**: $4.99/month for unlimited access
- **Stripe Integration**: Secure payment processing
- **Premium Features**: Enhanced functionality for subscribers

## 🔧 Customization

### Modify Search Limits
Edit the usage limits in `script.js`:
```javascript
this.state = {
    usageLimit: 10, // Change this number
    // ... other state
};
```

### Add New APIs
Extend the `apis` object and create new search methods:
```javascript
async searchNewAPI(query, options = {}) {
    // Implement new API integration
}
```

### Styling Changes
All visual customization can be done in `style.css`. The design uses CSS variables for easy theming.

## 🌐 Browser Support

- **Modern Browsers**: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+
- **Clipboard API**: Requires HTTPS for full functionality
- **Mobile**: iOS Safari 13+, Chrome Mobile 80+

## 🚨 Important Notes

### API Rate Limits
- **Tenor**: 20 calls per second, 50,000 per month (free tier)
- **Giphy**: 42 calls per hour, 1000 per month (free tier)

### CORS Considerations
For production deployment, you may need to:
1. Implement a backend proxy for API calls
2. Use server-side API key management
3. Set up proper CORS headers

### Security
- API keys are visible in client-side code
- Consider using environment variables with a build process
- Implement rate limiting on your server

## 💰 Monetization Setup

### Stripe Webhook Configuration
Set up webhooks to handle subscription events:
- `customer.subscription.created`
- `customer.subscription.updated` 
- `customer.subscription.deleted`

### Backend Requirements (Optional)
For production, consider implementing:
- User authentication system
- Subscription status management
- Usage analytics
- API key protection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🎉 Credits

- **Created by**: Raz (razbawt)
- **Powered by**: Tenor API & Giphy API
- **Payments**: Stripe
- **Icons**: Font Awesome
- **Fonts**: SF Pro Display

## 🐛 Issues & Support

Found a bug or have a suggestion? [Open an issue](https://github.com/razbawt/gif-engine/issues)

---

**Made with ❤️ by Raz** | [Website](https://razbot.dev) | [Twitter](https://twitter.com/razbawt)