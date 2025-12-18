import {
   View,
   Text,
   TextInput,
   TouchableOpacity,
   FlatList,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { MealAPI } from '../../services/mealApi';
import { useDebounce } from '../../hooks/useDebounce';
import { searchStyles } from '../../assets/styles/search.styles';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import RecipeCard from '../../components/RecipeCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const SearchScreen = () => {
   const [searchQuery, setSearchQuery] = useState('');
   const [recipe, setRecipe] = useState([]);
   const [loading, setLoading] = useState(false);
   const [initialLoading, setInitialLoading] = useState(true);

   const debouncedSearchQuery = useDebounce(searchQuery, 300);

   const performSearch = async (query) => {
      //No search query
      if (!query.trim()) {
         const randomMeals = await MealAPI.getRandomMeals(12);
         return randomMeals
            .map((meal) => MealAPI.transformMealData(meal))
            .filter((meal) => meal !== null);
      }
      //  search by name first then by ingredient if no results
      const nameResult = await MealAPI.searchMealsByName(query);
      let result = nameResult;

      if (result.length === 0) {
         const ingredientResult = await MealAPI.filterByIngredient(query);
         result = ingredientResult;
      }
      return result
         .slice(0, 12)
         .map((meal) => MealAPI.transformMealData(meal))
         .filter((meal) => meal != null);
   };

   useEffect(() => {
      const loadInitialData = async () => {
         try {
            const result = await performSearch('');
            setRecipe(result);
         } catch (error) {
            console.log('Error loading initial data:', error);
         } finally {
            setInitialLoading(false);
         }
      };

      loadInitialData();
   }, []);

   useEffect(() => {
      if (initialLoading) return;

      const handleSearch = async () => {
         setLoading(true);
         try {
            const results = await performSearch(debouncedSearchQuery);
            setRecipe(results);
         } catch (error) {
            console.error('Error searching:', error);
            setRecipe([]);
         } finally {
            setLoading(false);
         }
      };
      handleSearch();
   }, [debouncedSearchQuery, initialLoading]);

   if (initialLoading) return <LoadingSpinner message="Searching Recipe..." />;
   return (
      <View style={searchStyles.container}>
         <View style={searchStyles.searchSection}>
            <View style={searchStyles.searchContainer}>
               <Ionicons
                  name="Search"
                  size={20}
                  color={COLORS.textLight}
                  style={searchStyles.searchIcon}
               />
               <TextInput
                  style={searchStyles.searchInput}
                  placeholder="Search recipes ingredients..."
                  placeholderTextColor={COLORS.textLight}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  returnKeyType="search"
               />

               {searchQuery.length > 0 && (
                  <TouchableOpacity
                     onPress={() => setSearchQuery('')}
                     style={searchStyles.clearButton}
                  >
                     <Ionicons
                        name="close-circle"
                        size={20}
                        color={COLORS.textLight}
                     />
                  </TouchableOpacity>
               )}
            </View>
         </View>

         <View style={searchStyles.resultsSection}>
            <View style={searchStyles.resultsHeader}>
               <Text style={searchStyles.resultsTitle}>
                  {searchQuery
                     ? `Result for "${searchQuery}" `
                     : 'Popular Recipe'}
               </Text>
               <Text style={searchStyles.resultsCount}>
                  {recipe.length} found
               </Text>
            </View>
            {loading ? (
               <LoadingSpinner message="Searching Recipe.." />
            ) : (
               <FlatList
                  data={recipe}
                  renderItem={({ item }) => <RecipeCard recipe={item} />}
                  keyExtractor={(item) => item.id.toString()}
                  numColumns={2}
                  columnWrapperStyle={searchStyles.row}
                  contentContainerStyle={searchStyles.recipesGrid}
                  showsVerticalScrollIndicator={false}
                  ListEmptyComponent={<NoResultsFound />}
               />
            )}
         </View>
      </View>
   );
};

export default SearchScreen;

function NoResultsFound() {
   return (
      <View style={searchStyles.emptyState}>
         <Ionicons name="search-outline" size={64} color={COLORS.textLight} />
         <Text style={searchStyles.emptyTitle}>No Recipe Found</Text>
         <Text style={searchStyles.emptyDescription}>
            Try adjusting your search to try different keywords
         </Text>
      </View>
   );
}
