import { createApp } from './vendor/vue.esm-browser.prod.js';
import {
  getApiBaseUrl,
  fetchLessons,
  fetchLessonDetails,
  fetchTeachers,
  fetchTeacherLessons,
  fetchEnrolment,
  createOrder,
  updateLessonSpaces,
} from './api.js';
import {
  LESSON_CATEGORIES,
  sortLessons,
  getAvailableSpaces,
  getLessonCategory,
  filterLessonsByView,
  isValidName,
  isValidPhone,
} from './utils/lessons.js';

const SAVED_STORAGE_KEY = 'afterclass_saved_m01030169';

createApp({
  data() {
    return {
      view: 'catalogue',
      categories: LESSON_CATEGORIES,
      selectedCategory: '',
      availableOnly: false,
      lessons: [],
      teachers: [],
      selectedTeacher: null,
      selectedTeacherId: '',
      searchQuery: '',
      searchTimer: null,
      enrolmentByLesson: {},
      imageFailures: {},
      savedIds: [],
      savedOnly: false,
      cart: [],
      sortBy: 'subject',
      sortOrder: 'asc',
      loadingLessons: false,
      loadingDetail: false,
      detailLesson: null,
      submittingOrder: false,
      errorMessage: '',
      orderConfirmation: '',
      toastMessage: '',
      toastTimer: null,
      customerName: '',
      customerPhone: '',
      touched: {
        name: false,
        phone: false,
      },
    };
  },

  computed: {
    hasActiveFilters() {
      return Boolean(
        this.searchQuery.trim() ||
        this.selectedTeacherId ||
        this.selectedCategory ||
        this.savedOnly ||
        this.availableOnly
      );
    },
    spotlightLessons() {
      return this.lessons.slice(0, 3);
    },
    sortedLessons() {
      const filtered = filterLessonsByView(this.lessons, {
        category: this.selectedCategory,
        savedOnly: this.savedOnly,
        savedIds: this.savedIds,
      }).filter((lesson) => !this.availableOnly || this.availableSpaces(lesson) > 0);
      return sortLessons(filtered, this.sortBy, this.sortOrder);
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
    getCategory(subject) {
      return getLessonCategory(subject);
    },

    getImageUrl(imageName) {
      return `${getApiBaseUrl()}/images/${encodeURIComponent(imageName)}`;
    },

    availableSpaces(lesson) {
      return getAvailableSpaces(lesson, this.cart);
    },

    getTeacherName(teacherId) {
      const teacher = this.teachers.find((item) => item._id === teacherId);
      return teacher ? teacher.name : 'Assigned Staff';
    },

    async loadTeachers() {
      try {
        this.teachers = await fetchTeachers();
      } catch (error) {
        this.errorMessage = `Unable to load teachers: ${error.message}`;
      }
    },

    async loadLessons() {
      this.loadingLessons = true;
      this.errorMessage = '';
      try {
        if (this.selectedTeacherId && !this.searchQuery.trim()) {
          const data = await fetchTeacherLessons(this.selectedTeacherId);
          this.selectedTeacher = data.teacher;
          this.lessons = data.lessons;
        } else {
          this.selectedTeacher = this.teachers.find((t) => t._id === this.selectedTeacherId) || null;
          this.lessons = await fetchLessons({
            q: this.searchQuery,
            teacherId: this.selectedTeacherId,
          });
        }

        await this.loadAllEnrolments(this.lessons);
      } catch (error) {
        this.errorMessage = `Unable to load lessons from ${getApiBaseUrl()}: ${error.message}`;
      } finally {
        this.loadingLessons = false;
      }
    },

    async loadAllEnrolments(lessons) {
      await Promise.all(
        lessons.map(async (lesson) => {
          try {
            const info = await fetchEnrolment(lesson._id);
            this.enrolmentByLesson[lesson._id] = info.purchasedSpaces;
          } catch {
            // Keep existing value if a single enrolment lookup fails
          }
        })
      );
    },

    async refreshEnrolment(lessonId) {
      try {
        const info = await fetchEnrolment(lessonId);
        this.enrolmentByLesson[lessonId] = info.purchasedSpaces;
      } catch (error) {
        this.errorMessage = `Unable to load enrolment: ${error.message}`;
      }
    },

    async openLessonDetail(lessonId) {
      this.view = 'detail';
      this.loadingDetail = true;
      this.errorMessage = '';
      try {
        this.detailLesson = await fetchLessonDetails(lessonId);
      } catch (error) {
        this.errorMessage = `Unable to load lesson details: ${error.message}`;
        this.view = 'catalogue';
      } finally {
        this.loadingDetail = false;
      }
    },

    onSearchInput() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => {
        this.loadLessons();
      }, 200);
    },

    onTeacherChange() {
      this.loadLessons();
    },

    toggleSaved(lessonId) {
      if (this.savedIds.includes(lessonId)) {
        this.savedIds = this.savedIds.filter((id) => id !== lessonId);
      } else {
        this.savedIds = [...this.savedIds, lessonId];
      }
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(this.savedIds));
      } catch {
        // Ignore storage quota or private-mode restrictions
      }
    },

    resetFilters() {
      this.searchQuery = '';
      this.selectedTeacherId = '';
      this.selectedCategory = '';
      this.savedOnly = false;
      this.availableOnly = false;
      this.loadLessons();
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
          image: lesson.image,
          quantity: 1,
        });
      }

      this.toastMessage = `Added ${lesson.subject} to your basket.`;
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        this.toastMessage = '';
      }, 4000);
    },

    remainingForCartItem(lessonId) {
      const lesson = this.lessons.find((entry) => entry._id === lessonId);
      return lesson ? this.availableSpaces(lesson) : 0;
    },

    incrementCartItem(lessonId) {
      const lesson = this.lessons.find((entry) => entry._id === lessonId);
      if (lesson) {
        this.addToCart(lesson);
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
        this.view = 'catalogue';
      }
    },

    removeAllFromCart(lessonId) {
      this.cart = this.cart.filter((item) => item.lessonId !== lessonId);
      if (this.cart.length === 0) {
        this.view = 'catalogue';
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
        this.view = 'catalogue';

        await this.loadLessons();
      } catch (error) {
        this.errorMessage = `Checkout failed: ${error.message}`;
      } finally {
        this.submittingOrder = false;
      }
    },
  },

  async mounted() {
    try {
      const stored = JSON.parse(localStorage.getItem(SAVED_STORAGE_KEY) || '[]');
      if (Array.isArray(stored)) this.savedIds = stored;
    } catch {
      this.savedIds = [];
    }
    await this.loadTeachers();
    await this.loadLessons();
  },
}).mount('#app');
