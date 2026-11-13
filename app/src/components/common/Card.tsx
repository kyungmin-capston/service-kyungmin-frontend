import { View, Text, TouchableOpacity, ViewStyle } from "react-native";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { Heart, Users } from "lucide-react";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";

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
    <TouchableOpacity style={[classStyle("card__card"), style]} onPress={onPress}>
      <View style={classStyle("card__image-container")}>
        <ImageWithFallback src={image} alt={title} className="card__image" />

        {badge && (
          <View style={classStyle("card__badge")}>
            <Text style={classStyle("card__badge-text")}>{badge}</Text>
          </View>
        )}

        {(likes !== undefined || members !== undefined) && (
          <View style={classStyle("card__stats-container")}>
            {likes !== undefined && (
              <View style={classStyle("card__stat")}>
                <Heart size={12} color={colors.white} fill={colors.white} />
                <Text style={classStyle("card__stat-text")}>{likes}</Text>
              </View>
            )}
            {members !== undefined && (
              <View style={classStyle("card__stat")}>
                <Users size={12} color={colors.white} fill={colors.white} />
                <Text style={classStyle("card__stat-text")}>{members}</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={classStyle("card__content")}>
        <Text style={classStyle("card__title")} numberOfLines={2}>
          {title}
        </Text>
        {description && (
          <Text style={classStyle("card__description")} numberOfLines={1}>
            {description}
          </Text>
        )}
        {location && (
          <Text style={classStyle("card__location")} numberOfLines={1}>
            {location}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
