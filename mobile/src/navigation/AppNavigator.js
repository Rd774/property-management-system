import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PropertyDetailsScreen from '../screens/PropertyDetailsScreen';
import PropertyListScreen from '../screens/PropertyListScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="PropertyList">
        <Stack.Screen
          name="PropertyList"
          component={PropertyListScreen}
          options={{ title: 'Properties' }}
        />
        <Stack.Screen
          name="PropertyDetails"
          component={PropertyDetailsScreen}
          options={{ title: 'Property Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
