const themePrefix = '/theme';
const userPrefix = '/user';
const sttPrefix = '/stt';
const componentPrefix = `${themePrefix}/component`;
const orderPrefix = '/order';
const jobsPrefix = '/jobs';

export const routes = {
  dashboard: '/',
  user: userPrefix,
  // userAccount: `${userPrefix}/account`,
  // userProfile: `${userPrefix}/profile`,
  // userList: `${userPrefix}/list`,
  // userCreate: `${userPrefix}/create`,
  // userEdit: `${userPrefix}/edit`,
  blog: `${sttPrefix}/list`,
  blogCreatePost: `${sttPrefix}/create`,
  blogEditPost: `${sttPrefix}/edit`,
  blogPost: `${sttPrefix}/post`,
  uploads: `${sttPrefix}/uploads`,
  settings: `${sttPrefix}/settings`,
  themeTypography: `${themePrefix}/typography`,
  themeColors: `${themePrefix}/colors`,
  componentsButton: `${componentPrefix}/button`,
  calendar: `/calendar`,
  notFound: '/404',
  maintenance: '/maintenance',
  todoList: '/todo-list',
  ordersList: `${orderPrefix}/list`,
  ordersDetails: `${orderPrefix}/details`,
  jobsList: `${jobsPrefix}/list`,
  jobsDetails: `${jobsPrefix}/details`,
  jobsCreate: `${jobsPrefix}/create`,
  jobsEdit: `${jobsPrefix}/edit`,
  login: '/login',
  register: '/register',
  resetPassword: '/reset-password',
  verifyCode: '/verify-code',

};
