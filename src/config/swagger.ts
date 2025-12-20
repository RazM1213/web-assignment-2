import swaggerJsdoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Web Assignment 2 API',
    version: '1.0.0',
    description: 'RESTful API for managing users, posts, and comments with JWT authentication',
    contact: {
      name: 'API Support',
      email: 'support@example.com'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter JWT token'
      }
    },
    schemas: {
      User: {
        type: 'object',
        required: ['username', 'email', 'fullName', 'password'],
        properties: {
          _id: {
            type: 'string',
            description: 'User ID'
          },
          username: {
            type: 'string',
            description: 'Unique username',
            example: 'johndoe'
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'User email address',
            example: 'john@example.com'
          },
          fullName: {
            type: 'string',
            description: 'Full name of the user',
            example: 'John Doe'
          },
          createdAt: {
            type: 'string',
            format: 'date-time'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      RegisterRequest: {
        type: 'object',
        required: ['username', 'email', 'fullName', 'password'],
        properties: {
          username: {
            type: 'string',
            example: 'johndoe'
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'john@example.com'
          },
          fullName: {
            type: 'string',
            example: 'John Doe'
          },
          password: {
            type: 'string',
            format: 'password',
            minLength: 6,
            example: 'password123'
          }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['password'],
        properties: {
          username: {
            type: 'string',
            example: 'johndoe'
          },
          email: {
            type: 'string',
            format: 'email',
            example: 'john@example.com'
          },
          password: {
            type: 'string',
            format: 'password',
            example: 'password123'
          }
        }
      },
      AuthResponse: {
        type: 'object',
        properties: {
          id: {
            type: 'string'
          },
          username: {
            type: 'string'
          },
          email: {
            type: 'string'
          },
          fullName: {
            type: 'string'
          },
          accessToken: {
            type: 'string',
            description: 'JWT access token (short-lived)'
          },
          refreshToken: {
            type: 'string',
            description: 'JWT refresh token (long-lived)'
          }
        }
      },
      RefreshTokenRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: {
          refreshToken: {
            type: 'string',
            description: 'Refresh token to get new access token'
          }
        }
      },
      RefreshTokenResponse: {
        type: 'object',
        properties: {
          accessToken: {
            type: 'string'
          },
          refreshToken: {
            type: 'string'
          }
        }
      },
      Post: {
        type: 'object',
        required: ['title', 'content', 'userId'],
        properties: {
          _id: {
            type: 'string'
          },
          title: {
            type: 'string',
            example: 'My First Post'
          },
          content: {
            type: 'string',
            example: 'This is the content of my post'
          },
          userId: {
            type: 'object',
            description: 'User who created the post',
            properties: {
              _id: { type: 'string' },
              username: { type: 'string' },
              email: { type: 'string' },
              fullName: { type: 'string' }
            }
          },
          createdAt: {
            type: 'string',
            format: 'date-time'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      CreatePostRequest: {
        type: 'object',
        required: ['title', 'content', 'userId'],
        properties: {
          title: {
            type: 'string',
            example: 'My First Post'
          },
          content: {
            type: 'string',
            example: 'This is the content of my post'
          },
          userId: {
            type: 'string',
            description: 'ID of the user creating the post',
            example: '507f1f77bcf86cd799439011'
          }
        }
      },
      UpdatePostRequest: {
        type: 'object',
        properties: {
          title: {
            type: 'string'
          },
          content: {
            type: 'string'
          },
          userId: {
            type: 'string'
          }
        }
      },
      Comment: {
        type: 'object',
        required: ['content', 'userId', 'postId'],
        properties: {
          _id: {
            type: 'string'
          },
          content: {
            type: 'string',
            example: 'This is a comment'
          },
          userId: {
            type: 'object',
            description: 'User who created the comment',
            properties: {
              _id: { type: 'string' },
              username: { type: 'string' },
              email: { type: 'string' },
              fullName: { type: 'string' }
            }
          },
          postId: {
            type: 'object',
            description: 'Post this comment belongs to',
            properties: {
              _id: { type: 'string' },
              title: { type: 'string' }
            }
          },
          createdAt: {
            type: 'string',
            format: 'date-time'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      CreateCommentRequest: {
        type: 'object',
        required: ['content', 'userId', 'postId'],
        properties: {
          content: {
            type: 'string',
            example: 'This is a comment'
          },
          userId: {
            type: 'string',
            description: 'ID of the user creating the comment',
            example: '507f1f77bcf86cd799439011'
          },
          postId: {
            type: 'string',
            description: 'ID of the post',
            example: '507f1f77bcf86cd799439012'
          }
        }
      },
      UpdateCommentRequest: {
        type: 'object',
        properties: {
          content: {
            type: 'string'
          },
          userId: {
            type: 'string'
          },
          postId: {
            type: 'string'
          }
        }
      },
      UpdateUserRequest: {
        type: 'object',
        properties: {
          username: {
            type: 'string'
          },
          email: {
            type: 'string',
            format: 'email'
          },
          fullName: {
            type: 'string'
          },
          password: {
            type: 'string',
            format: 'password',
            minLength: 6
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'string',
            description: 'Error message'
          }
        }
      },
      HealthStatus: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            example: 'OK'
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          },
          uptime: {
            type: 'number',
            description: 'Server uptime in seconds'
          },
          database: {
            type: 'string',
            example: 'Connected'
          }
        }
      }
    }
  },
  tags: [
    {
      name: 'Health',
      description: 'Health check endpoint'
    },
    {
      name: 'Authentication',
      description: 'User authentication and authorization'
    },
    {
      name: 'Users',
      description: 'User management operations'
    },
    {
      name: 'Posts',
      description: 'Post management operations'
    },
    {
      name: 'Comments',
      description: 'Comment management operations'
    }
  ]
};

const options = {
  definition: swaggerDefinition,
  apis: ['./src/routes/*.ts', './index.ts', './src/controllers/*.ts']
};

export const swaggerSpec = swaggerJsdoc(options);

