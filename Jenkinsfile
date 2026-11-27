pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    environment {
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-credentials')
        EC2_HOST              = credentials('ec2-host')
        EC2_USER              = credentials('ec2-user')
        BACKEND_IMAGE         = "${DOCKERHUB_CREDENTIALS_USR}/foodiehub-backend"
        FRONTEND_IMAGE        = "${DOCKERHUB_CREDENTIALS_USR}/foodiehub-frontend"
        APP_DIR               = '/opt/foodiehub'
    }

    stages {
        stage('1. Checkout') {
            steps {
                checkout scm
                script {
                    env.GIT_COMMIT_SHORT = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
                }
            }
        }

        stage('2. Dependency Installation') {
            parallel {
                stage('Backend Dependencies') {
                    steps {
                        dir('backend') {
                            sh 'npm ci'
                        }
                    }
                }
                stage('Frontend Dependencies') {
                    steps {
                        dir('frontend') {
                            sh 'npm ci'
                        }
                    }
                }
            }
        }

        stage('3. Code Quality') {
            parallel {
                stage('Backend Lint') {
                    steps {
                        dir('backend') {
                            sh 'npm run lint'
                        }
                    }
                }
                stage('Frontend Lint') {
                    steps {
                        dir('frontend') {
                            sh 'npm run lint'
                        }
                    }
                }
            }
        }

        stage('4. Testing') {
            parallel {
                stage('Backend Tests') {
                    steps {
                        dir('backend') {
                            sh 'npm run test:ci'
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'backend/junit.xml'
                        }
                    }
                }
                stage('Frontend Tests') {
                    steps {
                        dir('frontend') {
                            sh 'npm run test:ci'
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'frontend/junit.xml'
                        }
                    }
                }
            }
        }

        stage('5. Build') {
            steps {
                dir('frontend') {
                    sh 'npm run build'
                }
                dir('backend') {
                    sh 'node -c src/server.js'
                }
            }
        }

        stage('6. Docker Build') {
            parallel {
                stage('Build Backend Image') {
                    steps {
                        sh "docker build -t ${BACKEND_IMAGE}:${BUILD_NUMBER} -t ${BACKEND_IMAGE}:latest ./backend"
                    }
                }
                stage('Build Frontend Image') {
                    steps {
                        sh "docker build -f frontend/Dockerfile -t ${FRONTEND_IMAGE}:${BUILD_NUMBER} -t ${FRONTEND_IMAGE}:latest ."
                    }
                }
            }
        }

        stage('7. Docker Hub Push') {
            steps {
                sh 'echo "$DOCKERHUB_CREDENTIALS_PSW" | docker login -u "$DOCKERHUB_CREDENTIALS_USR" --password-stdin'
                sh "docker push ${BACKEND_IMAGE}:${BUILD_NUMBER}"
                sh "docker push ${BACKEND_IMAGE}:latest"
                sh "docker push ${FRONTEND_IMAGE}:${BUILD_NUMBER}"
                sh "docker push ${FRONTEND_IMAGE}:latest"
                sh 'docker logout'
            }
        }

        stage('8. Deployment') {
            steps {
                sshagent(credentials: ['ec2-ssh-key']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} '
                            mkdir -p ${APP_DIR}
                        '
                        scp -o StrictHostKeyChecking=no docker-compose.yml docker-compose.prod.yml ${EC2_USER}@${EC2_HOST}:${APP_DIR}/
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} '
                            cd ${APP_DIR}
                            export DOCKERHUB_USERNAME=${DOCKERHUB_CREDENTIALS_USR}
                            export IMAGE_TAG=${BUILD_NUMBER}
                            docker compose -f docker-compose.yml -f docker-compose.prod.yml pull backend frontend
                            docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --remove-orphans
                        '
                    """
                }
            }
        }

        stage('9. Health Check') {
            steps {
                sh """
                    sleep 15
                    curl -fsS http://${EC2_HOST}/nginx-health
                    curl -fsS http://${EC2_HOST}/api/health
                """
            }
        }
    }

    post {
        success {
            echo "SUCCESS: FoodieHub build #${BUILD_NUMBER} (commit ${env.GIT_COMMIT_SHORT}) deployed to ${EC2_HOST}"
        }
        failure {
            echo "FAILURE: FoodieHub build #${BUILD_NUMBER} (commit ${env.GIT_COMMIT_SHORT}) failed. Check stage logs."
        }
    }
}
