using UnityEngine;
using UnityEngine.AI;

namespace MetroLife
{
    [RequireComponent(typeof(NavMeshAgent))]
    public sealed class MetroNPCWander : MonoBehaviour
    {
        [SerializeField] private Transform[] dailyDestinations;
        [SerializeField] private float waitAtDestination = 3f;
        private NavMeshAgent agent;
        private float waitTimer;

        private void Awake() => agent = GetComponent<NavMeshAgent>();

        private void Update()
        {
            if (dailyDestinations == null || dailyDestinations.Length == 0 || agent.pathPending) return;
            if (agent.remainingDistance > Mathf.Max(agent.stoppingDistance, 0.3f)) return;
            waitTimer += Time.deltaTime;
            if (waitTimer < waitAtDestination) return;
            waitTimer = 0f;
            Transform next = dailyDestinations[Random.Range(0, dailyDestinations.Length)];
            if (next) agent.SetDestination(next.position);
        }
    }
}
