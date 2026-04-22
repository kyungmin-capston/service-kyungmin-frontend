export const posts = [
  {
    id: 1,
    category: "질문",
    author: {
      name: "멍멍이주인",
      avatar: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?w=100",
      time: "2시간 전",
    },
    content: "우리 강아지 산책 코스 추천해요! 한강공원 쪽으로 자주 가는데 다른 좋은 곳 있을까요?",
    image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2026-04-20",
    views: 156,
    likes: 45,
    comments: 12,
  },
  {
    id: 2,
    category: "팁",
    author: {
      name: "훈련사123",
      avatar: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?w=100",
      time: "5시간 전",
    },
    content: "강아지 훈련 팁 공유합니다. 긍정 강화가 정말 중요해요!",
    image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: "2026-04-20",
    views: 234,
    likes: 38,
    comments: 8,
  },
  {
    id: 3,
    category: "후기",
    author: {
      name: "애견인",
      avatar: "https://images.unsplash.com/photo-1775831553949-2275837142f3?w=100",
      time: "1일 전",
    },
    content: "강아지 간식 추천해요. 이 제품 정말 좋더라구요!",
    date: "2026-04-19",
    views: 189,
    likes: 29,
    comments: 15,
  },
];

export const comments: { [key: number]: any[] } = {
  1: [
    {
      id: 1,
      author: {
        name: "산책러버",
        avatar: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?w=100",
      },
      content: "올림픽공원 추천드려요! 넓고 좋아요",
      time: "1시간 전",
      replies: [
        {
          id: 101,
          author: {
            name: "멍멍이주인",
            avatar: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?w=100",
          },
          content: "감사합니다! 한번 가볼게요",
          time: "30분 전",
        },
      ],
    },
    {
      id: 2,
      author: {
        name: "강아지집사",
        avatar: "https://images.unsplash.com/photo-1775831553949-2275837142f3?w=100",
      },
      content: "서울숲도 좋습니다",
      time: "40분 전",
      replies: [],
    },
  ],
  2: [
    {
      id: 3,
      author: {
        name: "반려견주인",
        avatar: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?w=100",
      },
      content: "좋은 정보 감사합니다!",
      time: "3시간 전",
      replies: [],
    },
  ],
  3: [
    {
      id: 4,
      author: {
        name: "간식덕후",
        avatar: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?w=100",
      },
      content: "저도 이거 사용중인데 정말 좋아요",
      time: "12시간 전",
      replies: [],
    },
  ],
};
