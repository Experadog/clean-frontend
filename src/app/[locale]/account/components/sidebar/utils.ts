
export const nav = (t: (key: string) => string) => [
  {
    title: t("myAppeals"),
    icon: "/inbox_icon.svg",
    link: "/appeal",
    indexNumber: 0,
  },
  {
    title: t("myOrders"),
    icon: "/mop_icon.svg",
    link: "/orders",
    indexNumber: 1,
  },
  {
    title: t("myAddresses"),
    icon: "/location_in_icon.svg",
    link: "/addresses",
    indexNumber: 2,
  },
  {
    title: t("favorites"),
    icon: "/favorite_in_icon.svg",
    link: "/favorites",
    indexNumber: 3,
  }
];


// {
//   title: "Отзывы",
//   icon: "/star_in_icon.svg",
//   link: "/feedback",
//   indexNumber: 4
// },