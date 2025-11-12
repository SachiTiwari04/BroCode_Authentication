"""
Flask decorator for JWT-protected routes.

Usage:
  from auth.jwt_decorator import require_auth

  @bp.route('/protected')
  @require_auth
  def protected(current_user):
      return {'ok': True, 'user_id': current_user['sub']}
"""

import functools
from flask import request, abort
from .auth_utils import verify_token


def require_auth(view):
    @functools.wraps(view)
    def wrapper(*args, **kwargs):
        auth = request.headers.get('Authorization', '')
        parts = auth.split()
        if len(parts) != 2 or parts[0].lower() != 'bearer':
            abort(401)
        token = parts[1]
        try:
            payload = verify_token(token)
        except Exception:
            abort(401)
        return view(payload, *args, **kwargs)
    return wrapper
