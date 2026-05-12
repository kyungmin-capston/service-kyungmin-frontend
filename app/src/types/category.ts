/** CategoryController → CategoryDTO */
export interface CategoryDTO {
  id: number;
  name: string;
  communityId: number;
}

/** CategoryController → CategoryCreateDTO */
export interface CategoryCreateDTO {
  name: string;
  communityId: number;
}

/** CategoryController → CategoryUpdateDTO */
export interface CategoryUpdateDTO {
  name: string;
  communityId: number;
}
