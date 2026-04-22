import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput } from "react-native";
import { Search, MapPin, Heart, ChevronLeft, ChevronRight, Users, Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useState } from "react";

export function HomeScreen() {
  const navigate = useNavigate();
  const [currentPetIndex, setCurrentPetIndex] = useState(0);
  const [selectedTab, setSelectedTab] = useState("hot");

  const pets = [
    { name: "멍멍이", age: "8살", breed: "리트리버", image: "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" },
    { name: "뭉치", age: "5살", breed: "푸들", image: "https://images.unsplash.com/photo-1616420486543-9d94ce1af95b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXRlJTIwZG9nJTIwcGFya3xlbnwxfHx8fDE3NzYzODk0MTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" },
    { name: "초코", age: "3살", breed: "비글", image: "https://images.unsplash.com/photo-1775831553949-2275837142f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRvZyUyMG91dGRvb3J8ZW58MXx8fHwxNzc2Mzg5NDE0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral" },
  ];

  const boards = [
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

  const popularPosts = [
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

  const currentPet = pets[currentPetIndex];

  const handlePrevPet = () => {
    setCurrentPetIndex((prev) => (prev === 0 ? pets.length - 1 : prev - 1));
  };

  const handleNextPet = () => {
    setCurrentPetIndex((prev) => (prev === pets.length - 1 ? 0 : prev + 1));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerLabel}>Location</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>강북구, 서울동부시 ~</Text>
            <MapPin size={16} color="#ffffff" />
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="모임 · 모집"
            placeholderTextColor="#999"
          />
        </View>

        {/* Dog Profile Card */}
        <View style={styles.dogCard}>
          <TouchableOpacity 
            style={[styles.navArrow, { left: 8 }]}
            onPress={handlePrevPet}
          >
            <ChevronLeft size={24} color="#333" />
          </TouchableOpacity>
          
          <ImageWithFallback
            source={{ uri: currentPet.image }}
            style={styles.dogImage}
          />
          <View style={styles.dogInfo}>
            <Text style={styles.dogName}>{`이름 · ${currentPet.name}`}</Text>
            <Text style={styles.dogDetails}>{`나이 · ${currentPet.age}`}</Text>
            <Text style={styles.dogDetails}>{`견종 · ${currentPet.breed}`}</Text>
          </View>
          <TouchableOpacity
            style={styles.walkButton}
            onPress={() => navigate("/walk")}
          >
            <Text style={styles.walkButtonText}>산책</Text>
            <Text style={styles.walkButtonText}>하기</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navArrow, { right: 8 }]}
            onPress={handleNextPet}
          >
            <ChevronRight size={24} color="#333" />
          </TouchableOpacity>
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
                onPress={() => navigate(`/board/${board.id}`)}
              >
                <View style={styles.boardImageContainer}>
                  <ImageWithFallback
                    source={{ uri: board.image }}
                    style={styles.boardImage}
                  />
                  {board.isHot ? (
                    <View style={styles.hotBadge}>
                      <Text style={styles.hotBadgeText}>🔥 hot</Text>
                    </View>
                  ) : null}
                  <View style={styles.likeBadge}>
                    <Heart size={12} color="#ffffff" fill="#ffffff" />
                    <Text style={styles.likeText}>{board.likes}</Text>
                  </View>
                  <View style={styles.membersBadge}>
                    <Users size={12} color="#ffffff" fill="#ffffff" />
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
                onPress={() => navigate(`/post/${post.id}`)}
              >
                <ImageWithFallback
                  source={{ uri: post.image }}
                  style={styles.postImage}
                />
                <View style={styles.postInfo}>
                  <Text style={styles.postTitle} numberOfLines={2}>
                    {post.title}
                  </Text>
                  <Text style={styles.postAuthor}>{post.author}</Text>
                  <View style={styles.postStats}>
                    <View style={styles.postStat}>
                      <Heart size={14} color="#FF6B6B" />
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
                  source={{ uri: item.image }}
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
                      <Heart size={14} color="#FF6B6B" fill="#FF6B6B" />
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
        onPress={() => navigate("/groups/create")}
      >
        <Plus size={24} color="#333" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFEF0",
  },
  header: {
    backgroundColor: "#2B2B2B",
    paddingTop: 44,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerContent: {
    gap: 4,
  },
  headerLabel: {
    fontSize: 12,
    color: "#999",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: "#ffffff",
    fontWeight: "500",
  },
  scrollContainer: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    margin: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  dogCard: {
    backgroundColor: "#C9B8A0",
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  dogImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E5E5E5",
  },
  dogInfo: {
    flex: 1,
    marginLeft: 16,
    gap: 4,
  },
  dogName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  dogDetails: {
    fontSize: 14,
    color: "#666",
  },
  walkButton: {
    backgroundColor: "#FFF9E6",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  walkButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  navArrow: {
    position: "absolute",
    top: "50%",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 20,
    padding: 8,
    transform: [{ translateY: -20 }],
    zIndex: 10,
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    backgroundColor: "#F5F5F5",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tabActive: {
    backgroundColor: "#FF9500",
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
  },
  tabTextActive: {
    color: "#ffffff",
  },
  boardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  boardCard: {
    width: "50%",
    padding: 8,
  },
  boardImageContainer: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 8,
  },
  boardImage: {
    width: "100%",
    height: 180,
    backgroundColor: "#E5E5E5",
  },
  hotBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FF9500",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  hotBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#ffffff",
  },
  likeBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  likeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  membersBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  membersText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  boardTitle: {
    fontSize: 12,
    color: "#333",
    lineHeight: 16,
  },
  boardLocation: {
    fontSize: 10,
    color: "#666",
    lineHeight: 14,
  },
  postsContainer: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 16,
  },
  postCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    gap: 12,
  },
  postImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#E5E5E5",
  },
  postInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  postTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    lineHeight: 20,
  },
  postAuthor: {
    fontSize: 12,
    color: "#999",
  },
  postStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  postStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  postStatText: {
    fontSize: 12,
    color: "#666",
  },
  answersContainer: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 16,
  },
  answerCard: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    gap: 12,
  },
  answerImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#E5E5E5",
  },
  answerInfo: {
    flex: 1,
    gap: 4,
  },
  answerQuestion: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
  },
  answerText: {
    fontSize: 12,
    color: "#666",
    lineHeight: 18,
  },
  answerMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  answerAuthor: {
    fontSize: 11,
    color: "#999",
  },
  answerLikes: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  answerLikesText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FF6B6B",
  },
  floatingButton: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#FFD700",
    borderRadius: 30,
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  },
});