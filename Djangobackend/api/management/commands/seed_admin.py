import os

from django.core.management.base import BaseCommand

from api.models import User


class Command(BaseCommand):
    help = 'Creates or updates a default ADMIN account for local development.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--email',
            default=os.getenv('ADMIN_EMAIL', 'admin@store.com'),
            help='Admin email address (default: ADMIN_EMAIL env var or admin@store.com)',
        )
        parser.add_argument(
            '--password',
            default=os.getenv('ADMIN_PASSWORD', 'Admin1234!'),
            help='Admin password (default: ADMIN_PASSWORD env var or Admin1234!)',
        )
        parser.add_argument(
            '--name',
            default='Store Admin',
            help='Admin display name',
        )

    def handle(self, *args, **options):
        email = options['email'].strip().lower()
        password = options['password']
        name = options['name'].strip()

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'name': name,
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
            },
        )
        user.name = name
        user.role = User.Role.ADMIN
        user.is_staff = True
        user.is_superuser = True
        user.set_password(password)
        user.save()

        verb = 'Created' if created else 'Updated'
        self.stdout.write(self.style.SUCCESS(f'{verb} admin user: {email}'))
