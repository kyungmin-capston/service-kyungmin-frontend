import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { Search, MapPin, Heart, ChevronLeft, ChevronRight, Users, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { getPosts, searchCommunities } from "@/services";
import { getPostImageUrls } from "@/utils/imageUrl";
import { styles } from "@/styles/screens/HomeScreen.styles";
import { colors } from "@/styles";
import { getCurrentUserId } from "@/utils/authStorage";

type HomePetCard = {
  name: string;
  age: string;
  breed: string;
  image: string;
};

const PLACEHOLDER_COMMUNITY_IMG =
  "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral";

export function HomeScreen() {
  const navigate = useNavigate();
  const [currentPetIndex, setCurrentPetIndex] = useState(0);
  const [selectedTab, setSelectedTab] = useState("hot");
  /** 펫 목록 API 연동 시 여기서 채웁니다. 비어 있으면 등록 안내를 표시합니다. */
  const [pets] = useState<HomePetCard[]>([]);

  const initialBoards = [
    {
      id: 1,
      title: "리산강아 (대형 리트리버\n사용자는 모임)",
      image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      likes: 3,
      members: 241,
      location: "전주시 위케도",
      isHot: true,
    },
    {
      id: 2,
      title: "경식당 (운동파크)\n서워터구 우리",
      image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      likes: 11,
      members: 156,
      location: "서울시 강남구",
      isHot: false,
    },
    {
      id: 3,
      title: "강식당 (운동파크)\n서워터구 구리",
      image: "https://images.unsplash.com/photo-1775831553949-2275837142f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRvZyUyMG91dGRvb3J8ZW58MXx8fHwxNzc2Mzg5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      likes: 5,
      members: 89,
      location: "인천시 부평구",
      isHot: false,
    },
    {
      id: 4,
      title: "강식당 (운동파크)\n서워터구 구리",
      image: "https://images.unsplash.com/photo-1620325698009-4163b8f6d501?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2clMjBwbGF5aW5nfGVufDF8fHx8MTc3NjM4OTQxNHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
      likes: 3,
      members: 67,
      location: "수원시 영통구",
      isHot: false,
    },
  ];

  const [boards, setBoards] = useState(initialBoards);

  const initialPopularPosts = [
    {
      id: 1,
      title: "우리 강아지 산책 코스 추천해요!",
      author: "멍멍이주인",
      likes: 45,
      comments: 12,
      image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 2,
      title: "강아지 훈련 팁 공유",
      author: "훈련사123",
      likes: 38,
      comments: 8,
      image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 3,
      title: "강아지 간식 추천",
      author: "애견인",
      likes: 29,
      comments: 15,
      image: "https://images.unsplash.com/photo-1775831553949-2275837142f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRvZyUyMG91dGRvb3J8ZW58MXx8fHwxNzc2Mzg5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 4,
      title: "애견카페 후기",
      author: "카페러버",
      likes: 22,
      comments: 6,
      image: "https://images.unsplash.com/photo-1620325698009-4163b8f6d501?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2clMjBwbGF5aW5nfGVufDF8fHx8MTc3NjM4OTQxNHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ];

  const [popularPosts, setPopularPosts] = useState(initialPopularPosts);

  useEffect(() => {
    searchCommunities({
      sortType: "MOST_LIKED",
      page: 0,
      size: 8,
      userId: getCurrentUserId(),
    })
      .then((res) => {
        const rows = res.data.content ?? [];
        if (rows.length === 0) return;
        setBoards(
          rows.map((c, i) => ({
            id: c.id,
            title: c.communityName,
            image: PLACEHOLDER_COMMUNITY_IMG,
            likes: Number(c.likeCount ?? 0),
            members: Number(c.memberCount ?? 0),
            location: "모임",
            isHot: i === 0,
          })),
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    getPosts({ limit: 8, offset: 0 })
      .then((res) => {
        const items = res.data.items ?? [];
        if (items.length === 0) return;
        setPopularPosts(
          items.map((p) => ({
            id: p.id,
            title: p.title,
            author: `회원 #${p.userId}`,
            likes: 0,
            comments: 0,
            image: getPostImageUrls(p)[0] || PLACEHOLDER_COMMUNITY_IMG,
          })),
        );
      })
      .catch(() => {});
  }, []);

  const popularAnswers = [
    {
      id: 1,
      question: "강아지가 밥을 안먹어요",
      answer: "수의사 상담을 받아보시는게 좋을 것 같습니다. 건강 문제일 수 있어요.",
      author: "수의사김박사",
      likes: 67,
      image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 2,
      question: "산책 시간은 얼마나?",
      answer: "하루 최소 30분~1시간 정도가 적당합니다.",
      author: "베테랑견주",
      likes: 52,
      image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 3,
      question: "강아지 목욕 주기",
      answer: "2주에 한 번 정도가 적당해요. 너무 자주 하면 피부가 건조해질 수 있습니다.",
      author: "그루밍전문가",
      likes: 41,
      image: "https://images.unsplash.com/photo-1775831553949-2275837142f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRvZyUyMG91dGRvb3J8ZW58MXx8fHwxNzc2Mzg5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 4,
      question: "강아지 사회화 훈련",
      answer: "어릴 때부터 다양한 환경과 사람들을 접하게 해주세요.",
      author: "훈련전문가",
      likes: 35,
      image: "https://images.unsplash.com/photo-1620325698009-4163b8f6d501?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2clMjBwbGF5aW5nfGVufDF8fHx8MTc3NjM4OTQxNHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ];

  const hasPets = pets.length > 0;
  const currentPet = hasPets ? pets[currentPetIndex] : null;

  useEffect(() => {
    if (pets.length === 0) return;
    setCurrentPetIndex((i) => (i >= pets.length ? 0 : i));
  }, [pets.length]);

  const handlePrevPet = () => {
    if (pets.length === 0) return;
    setCurrentPetIndex((prev) => (prev === 0 ? pets.length - 1 : prev - 1));
  };

  const handleNextPet = () => {
    if (pets.length === 0) return;
    setCurrentPetIndex((prev) => (prev === pets.length - 1 ? 0 : prev + 1));
  };

  const handleNavigateToSettingsForPet = () => {
    navigate("/settings");
  };

  const handleNavigateToWalk = () => {
    navigate("/walk");
  };

  const handleNavigateToBoard = (boardId: number) => {
    navigate(`/board/${boardId}`);
  };

  const handleNavigateToPost = (postId: number) => {
    navigate(`/post/${postId}`);
  };

  const handleNavigateToCreateGroup = () => {
    navigate("/groups/create");
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerLabel}>Location</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>강북구, 서울동부시 ~</Text>
            <MapPin size={16} color={colors.white} />
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={20} color={colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="모임 · 모집"
            placeholderTextColor={colors.textTertiary}
          />
        </View>

        {/* Dog Profile Card with Navigation */}
        <View style={styles.dogCardWrapper}>
          {!hasPets ? (
            <TouchableOpacity
              style={styles.emptyPetCard}
              onPress={handleNavigateToSettingsForPet}
              accessibilityRole="button"
              accessibilityLabel="펫 등록을 위해 설정으로 이동"
            >
              <Text style={styles.emptyPetText}>펫이 없습니다</Text>
              <Text style={styles.emptyPetSubText}>펫을 등록해주세요</Text>
            </TouchableOpacity>
          ) : (
            <>
              {pets.length > 1 ? (
                <TouchableOpacity
                  style={styles.navArrowLeft}
                  onPress={handlePrevPet}
                >
                  <ChevronLeft size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              ) : (
                <View style={styles.dogCardNavSpacer} />
              )}
              {currentPet ? (
                <View style={styles.dogCard}>
                  <ImageWithFallback
                    src={currentPet.image}
                    alt={`${currentPet.name} 사진`}
                    style={styles.dogImage}
                  />
                  <View style={styles.dogInfo}>
                    <Text style={styles.dogName}>{`이름 · ${currentPet.name}`}</Text>
                    <Text style={styles.dogDetails}>{`나이 · ${currentPet.age}`}</Text>
                    <Text style={styles.dogDetails}>{`견종 · ${currentPet.breed}`}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.walkButton}
                    onPress={handleNavigateToWalk}
                  >
                    <Text style={styles.walkButtonText}>산책</Text>
                    <Text style={styles.walkButtonText}>하기</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
              {pets.length > 1 ? (
                <TouchableOpacity
                  style={styles.navArrowRight}
                  onPress={handleNextPet}
                >
                  <ChevronRight size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              ) : (
                <View style={styles.dogCardNavSpacer} />
              )}
            </>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "hot" && styles.tabActive]}
            onPress={() => setSelectedTab("hot")}
          >
            <Text style={[styles.tabText, selectedTab === "hot" && styles.tabTextActive]}>
              🔥 hot 모임
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "posts" && styles.tabActive]}
            onPress={() => setSelectedTab("posts")}
          >
            <Text style={[styles.tabText, selectedTab === "posts" && styles.tabTextActive]}>
              인기있는 게시물
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === "answers" && styles.tabActive]}
            onPress={() => setSelectedTab("answers")}
          >
            <Text style={[styles.tabText, selectedTab === "answers" && styles.tabTextActive]}>
              인기있는 답변
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content based on selected tab */}
        {selectedTab === "hot" ? (
          <View style={styles.boardsGrid}>
            {boards.map((board) => (
              <TouchableOpacity
                key={board.id}
                style={styles.boardCard}
                onPress={() => handleNavigateToBoard(board.id)}
              >
                <View style={styles.boardImageContainer}>
                  <ImageWithFallback
                    src={board.image}
                    alt={board.title}
                    style={styles.boardImage}
                  />
                  {board.isHot ? (
                    <View style={styles.hotBadge}>
                      <Text style={styles.hotBadgeText}>🔥 hot</Text>
                    </View>
                  ) : null}
                  <View style={styles.likeBadge}>
                    <Heart size={12} color={colors.white} fill={colors.white} />
                    <Text style={styles.likeText}>{board.likes}</Text>
                  </View>
                  <View style={styles.membersBadge}>
                    <Users size={12} color={colors.white} fill={colors.white} />
                    <Text style={styles.membersText}>{board.members}</Text>
                  </View>
                </View>
                <Text style={styles.boardTitle}>{board.title}</Text>
                <Text style={styles.boardLocation}>{board.location}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {selectedTab === "posts" ? (
          <View style={styles.postsContainer}>
            {popularPosts.map((post) => (
              <TouchableOpacity
                key={post.id}
                style={styles.postCard}
                onPress={() => handleNavigateToPost(post.id)}
              >
                <ImageWithFallback
                  src={post.image}
                  alt={post.title}
                  style={styles.postImage}
                />
                <View style={styles.postInfo}>
                  <Text style={styles.postTitle} numberOfLines={2}>
                    {post.title}
                  </Text>
                  <Text style={styles.postAuthor}>{post.author}</Text>
                  <View style={styles.postStats}>
                    <View style={styles.postStat}>
                      <Heart size={14} color={colors.primary} />
                      <Text style={styles.postStatText}>{post.likes}</Text>
                    </View>
                    <Text style={styles.postStatText}>{`댓글 ${post.comments}`}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {selectedTab === "answers" ? (
          <View style={styles.answersContainer}>
            {popularAnswers.map((item) => (
              <TouchableOpacity key={item.id} style={styles.answerCard}>
                <ImageWithFallback
                  src={item.image}
                  alt={item.question}
                  style={styles.answerImage}
                />
                <View style={styles.answerInfo}>
                  <Text style={styles.answerQuestion} numberOfLines={1}>
                    Q. {item.question}
                  </Text>
                  <Text style={styles.answerText} numberOfLines={2}>
                    {item.answer}
                  </Text>
                  <View style={styles.answerMeta}>
                    <Text style={styles.answerAuthor}>{item.author}</Text>
                    <View style={styles.answerLikes}>
                      <Heart size={14} color={colors.primary} fill={colors.primary} />
                      <Text style={styles.answerLikesText}>{item.likes}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={handleNavigateToCreateGroup}
      >
        <Plus size={24} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );
}

