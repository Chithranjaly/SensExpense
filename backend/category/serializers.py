from rest_framework import serializers
from .models import Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'user', 'category_name', 'description']
        read_only_fields = ['id', 'user']

    def validate_category_name(self, value):
        
        value = value.strip()
        
        if not value:
            raise serializers.ValidationError('Category name cannot be empty.')
        
        request = self.context.get('request')
        if request is None or not request.user.is_authenticated:
            return value  
        
        user = request.user
        
        queryset = Category.objects.filter(user=user, category_name__iexact=value)
        if self.instance is not None:
            queryset = queryset.exclude(pk=self.instance.pk)
        
        if queryset.exists():
            raise serializers.ValidationError(
                f'You already have a category named "{value}".'
            )
        
        return value