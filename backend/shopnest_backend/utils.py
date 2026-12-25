from rest_framework import serializers


ALLOWED_IMAGE_EXTENSIONS = {'jpg', 'jpeg', 'png', 'webp', 'gif'}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def validate_image_file(file_obj):
    """Validate uploaded image size and file extension."""
    if not file_obj:
        return file_obj
    if file_obj.size > MAX_IMAGE_SIZE_BYTES:
        raise serializers.ValidationError('Image file size must not exceed 5 MB.')
    ext = file_obj.name.rsplit('.', 1)[-1].lower() if '.' in file_obj.name else ''
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise serializers.ValidationError(
            'Unsupported image format. Allowed formats: jpg, jpeg, png, webp, gif.'
        )
    return file_obj


def resolve_image_url(obj, request=None):
    """Return uploaded image URL if available, otherwise fallback to image_url."""
    if getattr(obj, 'image', None):
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url
    return getattr(obj, 'image_url', '') or ''
