import PaymentFailure from '@/components/paymentStatus/PaymentFailure'
import PaymentSuccess from '@/components/paymentStatus/PaymentSuccess'

const PaymentResult = ({ isSuccess, transactionId, amount, recipient, errorMessage }) => {
     return (
          <div>
               {isSuccess ? (
                    <PaymentSuccess
                         transactionId={transactionId}
                         amount={amount}
                         recipient={recipient}
                    />
               ) : (
                    <PaymentFailure
                         errorMessage={errorMessage}
                         transactionId={transactionId}
                    />
               )}
          </div>
     )
}

export default PaymentResult
