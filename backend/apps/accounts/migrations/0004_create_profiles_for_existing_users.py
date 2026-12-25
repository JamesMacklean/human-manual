from django.db import migrations


def create_profiles_for_existing_users(apps, schema_editor):
    CustomUser = apps.get_model('accounts', 'CustomUser')
    Profile = apps.get_model('accounts', 'Profile')
    for user in CustomUser.objects.all():
        Profile.objects.get_or_create(user=user)


def noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0003_profile'),
    ]

    operations = [
        migrations.RunPython(create_profiles_for_existing_users, noop),
    ]
