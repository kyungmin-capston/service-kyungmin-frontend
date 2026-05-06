import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { Heart, Users } from "lucide-react";
import { colors } from "@/styles";
import { styles } from "@/styles/components/Card.styles";

interface CardProps {
  title: string;
  description?: string;
  image: string;
  onPress: () => void;
  likes?: number;
  members?: number;
  badge?: string;
  location?: string;
  style?: ViewStyle;
}

export function Card({
  title,
  description,
  image,
  onPress,
  likes,
  members,
  badge,
  location,
  style,
}: CardProps) {
  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress}>
      <View style={styles.imageContainer}>
        <ImageWithFallback src={image} alt={title} style={styles.image} />

        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}

        {(likes !== undefined || members !== undefined) && (
          <View style={styles.statsContainer}>
            {likes !== undefined && (
              <View style={styles.stat}>
                <Heart size={12} color={colors.white} fill={colors.white} />
                <Text style={styles.statText}>{likes}</Text>
              </View>
            )}
            {members !== undefined && (
              <View style={styles.stat}>
                <Users size={12} color={colors.white} fill={colors.white} />
                <Text style={styles.statText}>{members}</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {description && (
          <Text style={styles.description} numberOfLines={1}>
            {description}
          </Text>
        )}
        {location && (
          <Text style={styles.location} numberOfLines={1}>
            {location}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
