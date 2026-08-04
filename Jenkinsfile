pipeline {
    agent any

    environment {
        // Defined consistently as REGISTRY_USER
        REGISTRY_USER = 'snowhound2005'
        IMAGE_NAME    = 'health-centre'
        APP_VERSION   = 'v1.0'
        
        // Build tag e.g., v1.0.9
        BUILD_TAG     = "${APP_VERSION}.${env.BUILD_NUMBER}"
    }

    stages {
        stage('Initialize & Set Variables') {
            steps {
                script {
                    // Safely extract short Git SHA (fallback to 'latest' if commit is missing)
                    env.SHORT_COMMIT = env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'latest'
                }
            }
        }

        stage('Test Shell') {
            steps {
                sh 'docker --version'
            }
        }

        stage('Build Docker Images') {
            steps {
                echo "Building image tag: ${BUILD_TAG}"
                
                // Build and tag using REGISTRY_USER consistently
                sh "docker build -t ${REGISTRY_USER}/${IMAGE_NAME}:${BUILD_TAG} -t ${REGISTRY_USER}/${IMAGE_NAME}:${SHORT_COMMIT} ./nginx"
                
                // Tag as latest for local convenience
                sh "docker tag ${REGISTRY_USER}/${IMAGE_NAME}:${BUILD_TAG} ${REGISTRY_USER}/${IMAGE_NAME}:latest"
            }
        }

        stage('Push to Registry') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials-2', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    
                    // Push all version tags
                    sh "docker push ${REGISTRY_USER}/${IMAGE_NAME}:${BUILD_TAG}"
                    sh "docker push ${REGISTRY_USER}/${IMAGE_NAME}:${SHORT_COMMIT}"
                    sh "docker push ${REGISTRY_USER}/${IMAGE_NAME}:latest"
                }
            }
        }

        stage('Deploy to Docker Swarm Cluster') {
            steps {
                echo "Deploying version ${BUILD_TAG} to Docker Swarm..."
                sh "IMAGE_TAG=${BUILD_TAG} docker stack deploy --compose-file docker-compose.yml health_centre --with-registry-auth"
            }
        }
    }

    post {
        always {
            // Clean up session credential state
            sh 'docker logout'
        }
    }
}