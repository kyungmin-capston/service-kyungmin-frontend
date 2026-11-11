import { useState, useEffect, useCallback, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { searchCommunities } from "@/services";
import { styles } from "@/styles/screens/GroupsScreen.styles";
import { colors } from "@/styles";
import { getCurrentUserId } from "@/utils/authStorage";
import { getCommunityImageUrl } from "@/utils/imageUrl";

// const PLACEHOLDER_IMG =
//   "https://images.unsplash.com/photo-1637852422069-81efc85e0a79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb2xkZW4lMjByZXRyaWV2ZXIlMjBkb2d8ZW58MXx8fHwxNzc2MzE4NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080";

const PAGE_SIZE = 20;

interface Group {
  id: number;
  title: string;
  description: string;
  image: string;
}

export function GroupsScreen() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);

  const loadMore = useCallback(async (pageToLoad: number, reset = false) => {
    if (loadingRef.current || (!hasMore && !reset)) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const res = await searchCommunities({
        page: pageToLoad,
        size: PAGE_SIZE,
        sortType: "LATEST",
        userId: getCurrentUserId(),
      });
      const rows = res.data.content ?? [];
      const mapped: Group[] = rows.map((c) => ({
        id: c.id,
        title: c.communityName ?? "모임",
        description: c.simpleIntroduce ?? "",
        image: getCommunityImageUrl(c) ?? "",
      }));
      setGroups((prev) => (reset ? mapped : [...prev, ...mapped]));
      setHasMore(rows.length === PAGE_SIZE);
      setPage(pageToLoad + 1);
    } catch {
      /* 유지 */
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [hasMore]);

  useEffect(() => {
    loadMore(0, true);
  }, []);

  const handleScroll = (e: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const isBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 80;
    if (isBottom && hasMore && !loading) {
      loadMore(page);
    }
  };

  return (
    <View style={styles.container}>
      <View id="groups-screen-header">
        <Text id="groups-screen-header-title">모임</Text>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        onScroll={handleScroll}
        scrollEventThrottle={400}
      >
        <View style={styles.groupsList}>
          {groups.map((group) => (
            <TouchableOpacity
              key={group.id}
              style={styles.groupCard}
              onPress={() => navigate(`/board/${group.id}`)}
            >
              <ImageWithFallback
                src={group.image}
                alt={group.title}
                style={styles.groupImage}
              />
              <View style={styles.groupInfo}>
                <Text style={styles.groupTitle} numberOfLines={1}>
                  {group.title}
                </Text>
                <Text style={styles.groupDescription} numberOfLines={1}>
                  {group.description}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {loading && (
          <ActivityIndicator
            style={styles.loadingContainer}
            color={colors.primary}
          />
        )}

        {!hasMore && groups.length > 0 && (
          <Text style={styles.endMessage}>
            모든 모임을 불러왔어요 🐾
          </Text>
        )}
      </ScrollView>
    </View>
  );
}