using UnityEngine;

namespace MetroLife
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class MetroPlayerController : MonoBehaviour
    {
        [SerializeField] private Transform cameraTransform;
        [SerializeField] private float walkSpeed = 3.8f;
        [SerializeField] private float runSpeed = 6.2f;
        [SerializeField] private float rotationSharpness = 12f;
        [SerializeField] private float gravity = -18f;

        private CharacterController controller;
        private Vector2 moveInput;
        private bool running;
        private float verticalVelocity;

        public void SetMoveInput(Vector2 value) => moveInput = Vector2.ClampMagnitude(value, 1f);
        public void SetRunning(bool value) => running = value;

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
            if (cameraTransform == null && Camera.main != null)
                cameraTransform = Camera.main.transform;
        }

        private void Update()
        {
            Vector2 input = moveInput;
#if UNITY_EDITOR || UNITY_STANDALONE
            input += new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
            input = Vector2.ClampMagnitude(input, 1f);
#endif
            Vector3 forward = cameraTransform ? Vector3.ProjectOnPlane(cameraTransform.forward, Vector3.up).normalized : Vector3.forward;
            Vector3 right = cameraTransform ? Vector3.ProjectOnPlane(cameraTransform.right, Vector3.up).normalized : Vector3.right;
            Vector3 direction = Vector3.ClampMagnitude(right * input.x + forward * input.y, 1f);

            if (controller.isGrounded && verticalVelocity < 0f) verticalVelocity = -2f;
            verticalVelocity += gravity * Time.deltaTime;
            float speed = running ? runSpeed : walkSpeed;
            Vector3 velocity = direction * speed + Vector3.up * verticalVelocity;
            controller.Move(velocity * Time.deltaTime);

            if (direction.sqrMagnitude > 0.001f)
            {
                Quaternion target = Quaternion.LookRotation(direction, Vector3.up);
                transform.rotation = Quaternion.Slerp(transform.rotation, target, rotationSharpness * Time.deltaTime);
            }
        }

        public void SetCamera(Transform value) => cameraTransform = value;
    }
}
