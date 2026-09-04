export type LearningPath = {
  id: string
  title: string
  description: string
  sections?: string[]
  categories?: string[]
  tags?: string[]
}

export const learningPaths: LearningPath[] = [
  {
    id: "linux-server-ops",
    title: "리눅스 서버 운영",
    description: "운영 중 자주 만나는 명령, 로그, 디스크, 네트워크 진단 글을 묶은 경로입니다.",
    categories: ["리눅스", "서버구축"],
    tags: ["Linux", "linux", "journalctl", "systemd", "ssh"],
  },
  {
    id: "container-platform",
    title: "컨테이너 플랫폼",
    description: "Docker, Compose, Swarm, 이미지 운영과 배포 자동화로 이어지는 경로입니다.",
    categories: ["Docker", "도커", "도커 컴포즈", "도커스웜", "도커이미지"],
    tags: ["Docker", "docker", "compose", "swarm"],
  },
  {
    id: "network-lab",
    title: "네트워크 랩",
    description: "L2/L3 기초부터 NAT, VPN, EVE-NG 실습까지 이어지는 네트워크 경로입니다.",
    categories: ["네트워크", "EVE-NG", "OPNsense"],
    tags: ["네트워크", "Network", "VPN", "NAT"],
  },
  {
    id: "kubernetes-practice",
    title: "쿠버네티스 실습",
    description: "설치, 서비스 디스커버리, Ingress, 업그레이드와 장애 대응 흐름을 따라갑니다.",
    categories: ["쿠버네티스"],
    tags: ["Kubernetes", "k8s", "쿠버네티스"],
  },
]

