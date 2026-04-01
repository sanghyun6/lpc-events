import { ScrollView, TouchableOpacity, Text } from 'react-native';
import { CATEGORIES } from '@/constants/categories';

interface CategoryFilterProps {
  selected: string;
  onSelect: (id: string) => void;
}

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}
    >
      <TouchableOpacity
        onPress={() => onSelect('all')}
        className="px-4 py-1.5 rounded-full border"
        style={{
          backgroundColor: selected === 'all' ? '#2D5F8A' : '#FFFFFF',
          borderColor: '#2D5F8A',
        }}
      >
        <Text
          className="text-sm font-medium"
          style={{ color: selected === 'all' ? '#FFFFFF' : '#2D5F8A' }}
        >
          All
        </Text>
      </TouchableOpacity>

      {CATEGORIES.map((cat) => (
        <TouchableOpacity
          key={cat.id}
          onPress={() => onSelect(cat.id)}
          className="px-4 py-1.5 rounded-full border"
          style={{
            backgroundColor: selected === cat.id ? cat.color : '#FFFFFF',
            borderColor: selected === cat.id ? cat.color : '#D1D5DB',
          }}
        >
          <Text
            className="text-sm font-medium"
            style={{ color: selected === cat.id ? '#FFFFFF' : '#6B7280' }}
          >
            {cat.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
