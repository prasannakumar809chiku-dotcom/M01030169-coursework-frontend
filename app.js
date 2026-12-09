import { createApp } from './vendor/vue.esm-browser.prod.js';
import {
  getApiBaseUrl,
  fetchLessons,
  createOrder,
  updateLessonSpaces,
} from './api.js';
import {
  sortLessons,
  getAvailableSpaces,
  isValidName,
  isValidPhone,
} from './utils/lessons.js';

createApp({
  data() {
    return {
      lessons: [],
      cart: [],
      sortBy: 'subject',
      sortOrder: 'asc',
      showCart: false,
      loadingLessons: false,
      submittingOrder: false,
      errorMessage: '',
      orderConfirmation: '',
      customerName: '',
      customerPhone: '',
      touched: {
        name: false,
        phone: false,
      },
    };
  },

  computed: {
    sortedLessons() {
      return sortLessons(this.lessons, this.sortBy, this.sortOrder);
    },
    totalCartItems() {
      return this.cart.reduce((sum, item) => sum + item.quantity, 0);
    },
    cartTotal() {
      return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    },
    nameIsValid() {
      return isValidName(this.customerName);
    },
    phoneIsValid() {
      return isValidPhone(this.customerPhone);
    },
  },

  methods: {
    getImageUrl(imageName) {
      return `${getApiBaseUrl()}/images/${encodeURIComponent(imageName)}`;
    },

    availableSpaces(lesson) {
      return getAvailableSpaces(lesson, this.cart);
    },

    async loadLessons() {
      this.loadingLessons = true;
      this.errorMessage = '';
      try {
        this.lessons = await fetchLessons();
      } catch (error) {
        this.errorMessage = `Unable to load lessons from ${getApiBaseUrl()}: ${error.message}`;
      } finally {
        this.loadingLessons = false;
      }
    },

    addToCart(lesson) {
      if (this.availableSpaces(lesson) <= 0) return;
      this.orderConfirmation = '';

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

    async submitOrder() {
      this.touched.name = true;
      this.touched.phone = true;
      this.errorMessage = '';

      if (!this.nameIsValid) {
        this.$refs.nameInput?.focus();
        return;
      }
      if (!this.phoneIsValid) {
        this.$refs.phoneInput?.focus();
        return;
      }
      if (this.cart.length === 0) return;

      this.submittingOrder = true;
      try {
        const orderPayload = {
          name: this.customerName.trim(),
          phone: this.customerPhone.trim(),
          items: this.cart.map((item) => ({
            lessonId: item.lessonId,
            quantity: item.quantity,
          })),
        };

        const savedOrder = await createOrder(orderPayload);

        // Persist updated availability for each purchased lesson via PUT /lessons/:id
        for (const item of this.cart) {
          const lesson = this.lessons.find((entry) => entry._id === item.lessonId);
          if (lesson) {
            const updatedSpaces = Math.max(0, Number(lesson.spaces) - item.quantity);
            await updateLessonSpaces(item.lessonId, updatedSpaces);
          }
        }

        const totalOrdered = this.totalCartItems;
        this.orderConfirmation = `Order confirmed (#${savedOrder._id}) for ${savedOrder.name} (${totalOrdered} space(s) booked).`;
        this.cart = [];
        this.customerName = '';
        this.customerPhone = '';
        this.touched = { name: false, phone: false };
        this.showCart = false;

        await this.loadLessons();
      } catch (error) {
        this.errorMessage = `Checkout failed: ${error.message}`;
      } finally {
        this.submittingOrder = false;
      }
    },
  },

  mounted() {
    this.loadLessons();
  },
}).mount('#app');
