from rest_framework import serializers

from category.models import Category
from .models import Expenses

class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expenses
        fields = ['id','category','title','description','date','amount']
        read_only_fields = ['created_at']
        

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            fields['category'].queryset = Category.objects.filter(user=request.user)
            
        return fields
