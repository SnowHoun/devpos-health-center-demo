pipeline {
    agent any

    environment {
        REGISTRY_USER = 'snowhound2005'
        WEB_IMAGE     = 'health-centre-app'
        PROXY_IMAGE   = 'health-reverse-proxy'
        
        // Explicitly defining your version tag as V1
        IMAGE_TAG     = 'V1'
    }

    stages {
        stage('Initialize Variables') {
            steps {
                script {
                    env.SHORT_COMMIT = env.GIT_COMMIT ? "V1-${env.GIT_COMMIT.take(7)}" : 'V1'
                    echo "Deploying Health Centre Stack with Version Tag: ${env.IMAGE_TAG}"
                }
            }
        }

        // Speed Optimization: Parallelize image builds using Declarative syntax
        stage('Build Docker Images (Parallel)') {
            parallel {
                stage('Build Web Application') {
                    steps {
                        echo "Building ${WEB_IMAGE}:${IMAGE_TAG}..."
                        sh "docker build -t ${REGISTRY_USER}/${WEB_IMAGE}:${IMAGE_TAG} -t ${REGISTRY_USER}/${WEB_IMAGE}:${SHORT_COMMIT} ./web"
                    }
                }
                stage('Build Reverse Proxy') {
                    steps {
                        echo "Building ${PROXY_IMAGE}:${IMAGE_TAG}..."
                        sh "docker build -t ${REGISTRY_USER}/${PROXY_IMAGE}:${IMAGE_TAG} -t ${REGISTRY_USER}/${PROXY_IMAGE}:${SHORT_COMMIT} ./nginx"
                    }
                }
            }
        }

        // Speed Optimization: Parallelize pushing to Docker Hub inside a script block
        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials-2', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    
                    script {
                        parallel(
                            'Push Web App': {
                                sh "docker push ${REGISTRY_USER}/${WEB_IMAGE}:${IMAGE_TAG}"
                                sh "docker push ${REGISTRY_USER}/${WEB_IMAGE}:${SHORT_COMMIT}"
                            },
                            'Push Reverse Proxy': {
                                sh "docker push ${REGISTRY_USER}/${PROXY_IMAGE}:${IMAGE_TAG}"
                                sh "docker push ${REGISTRY_USER}/${PROXY_IMAGE}:${SHORT_COMMIT}"
                            }
                        )
                    }
                }
            }
        }

        stage('Deploy to Docker Swarm Cluster') {
            steps {
                echo "Deploying version ${IMAGE_TAG} to Docker Swarm..."
                sh """
                    export REGISTRY_USER=${REGISTRY_USER}
                    export IMAGE_TAG=${IMAGE_TAG}
                    docker stack deploy --compose-file docker-compose.yml health_centre --with-registry-auth --resolve-image=always
                """
            }
        }
    }

    post {
        always {
            sh 'docker logout'
        }
    }
}