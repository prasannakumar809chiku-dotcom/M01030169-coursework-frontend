import { createApp } from './vendor/vue.esm-browser.prod.js';
import { sortLessons, getAvailableSpaces } from './utils/lessons.js';

const apiBaseUrl = window.APP_CONFIG?.apiBaseUrl || 'http://localhost:3000';

createApp({
  data() {
    return {
      lessons: [],
      cart: [],
      sortBy: 'subject',
      sortOrder: 'asc',
      showCart: false,
      loadingLessons: false,
      errorMessage: '',
    };
  },

  computed: {
    sortedLessons() {
      return sortLessons(this.lessons, this.sortBy, this.sortOrder);
    },
    totalCartItems() {
      return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    },
  },

  methods: {
    getImageUrl(imageName) {
      return `${apiBaseUrl}/images/${encodeURIComponent(imageName)}`;
    },

    availableSpaces(lesson) {
      return getAvailableSpaces(lesson, this.cart);
    },

    async loadLessons() {
      this.loadingLessons = true;
      this.errorMessage = '';
      try {
        const res = await fetch(`${apiBaseUrl}/lessons`);
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
        this.lessons = await res.json();
      } catch (error) {
        this.errorMessage = `Unable to load lessons from ${apiBaseUrl}: ${error.message}`;
      } finally {
        this.loadingLessons = false;
      }
    },

    addToCart(lesson) {
      if (this.availableSpaces(lesson) <= 0) return;

      const existing = this.cart.find((item) => item.lessonId === lesson._id);
      if (existing) {
        existing.quantity += 1;
      } else {
        this.cart.push({
          lessonId: lesson._id,
          subject: lesson.subject,
          location: lesson.location,
          price: lesson.price,
          quantity: 1,
        });
      }
    },

    removeFromCart(lessonId) {
      const index = this.cart.findIndex((item) => item.lessonId === lessonId);
      if (index === -1) return;

      if (this.cart[index].quantity > 1) {
        this.cart[index].quantity -= 1;
      } else {
        this.cart.splice(index, 1);
      }

      if (this.cart.length === 0) {
        this.showCart = false;
      }
    },
  },

  mounted() {
    this.loadLessons();
  },
}).mount('#app');
